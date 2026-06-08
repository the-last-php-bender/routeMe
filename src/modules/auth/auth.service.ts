import {
  Injectable,
  Inject,
  Logger,
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { USERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { IUsersService } from '../../common/interfaces/users-service.interface';
import { Role } from '../../common/constants/roles.enum';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SocialLoginDto } from './dto/social-login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserEntity } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(USERS_SERVICE_TOKEN) private readonly usersService: IUsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signUp(dto: SignupDto): Promise<AuthResponseDto> {
    try {
      const hasEmailPassword = dto.email && dto.password;
      const hasPhone = !!dto.phoneNumber;

      if (!hasEmailPassword && !hasPhone) {
        throw new BadRequestException('Either (email + password) OR (phoneNumber) must be provided');
      }

      if (dto.email) {
        const existingEmail = await this.usersService.findByEmail(dto.email);
        if (existingEmail) {
          throw new ConflictException('Email already registered');
        }
      }

      if (dto.phoneNumber) {
        const existingPhone = await this.usersService.findByPhone(dto.phoneNumber);
        if (existingPhone) {
          throw new ConflictException('Phone number already registered');
        }
      }

      let passwordHash: string | undefined;
      if (dto.password) {
        const saltRounds = parseInt(
          this.configService.get<string>('BCRYPT_SALT_ROUNDS') ?? '10',
          10,
        );
        passwordHash = await bcrypt.hash(dto.password, saltRounds);
      }

      const user = await this.usersService.create({
        email: dto.email ?? null,
        phoneNumber: dto.phoneNumber ?? null,
        passwordHash: passwordHash ?? null,
        fullName: dto.fullName ?? null,
        role: Role.USER,
        isEmailVerified: false,
        provider: 'local',
      } as Partial<UserEntity>);

      const accessToken = this.generateJwt(user);

      return this.buildAuthResponse(user, accessToken);
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      this.logger.error('Error during sign up', (error as Error).stack);
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user || !user.passwordHash) {
        throw new NotFoundException('User not found');
      }

      const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const accessToken = this.generateJwt(user);

      return this.buildAuthResponse(user, accessToken);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      this.logger.error('Error during login', (error as Error).stack);
      throw error;
    }
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user) {
        return { message: 'If this email is registered, an OTP has been sent' };
      }

      const otpLength = parseInt(
        this.configService.get<string>('OTP_LENGTH') ?? '4',
        10,
      );
      const otpExpiryMinutes = parseInt(
        this.configService.get<string>('OTP_EXPIRY_MINUTES') ?? '10',
        10,
      );

      const otpCode = Array.from({ length: otpLength }, () =>
        Math.floor(Math.random() * 10),
      ).join('');

      user.otpCode = otpCode;
      user.otpExpiresAt = new Date(Date.now() + otpExpiryMinutes * 60 * 1000);

      await this.usersService.create(user);

      this.logger.log(`OTP generated for ${dto.email}`);

      return { message: 'If this email is registered, an OTP has been sent' };
    } catch (error) {
      this.logger.error('Error in forgot password', (error as Error).stack);
      return { message: 'If this email is registered, an OTP has been sent' };
    }
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ message: string }> {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (!user.otpCode || !user.otpExpiresAt) {
        throw new BadRequestException('Invalid or expired OTP');
      }

      if (user.otpCode !== dto.otp || user.otpExpiresAt < new Date()) {
        throw new BadRequestException('Invalid or expired OTP');
      }

      return { message: 'OTP verified successfully' };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error('Error verifying OTP', (error as Error).stack);
      throw error;
    }
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (!user.otpCode || !user.otpExpiresAt) {
        throw new BadRequestException('Invalid or expired OTP');
      }

      if (user.otpCode !== dto.otp || user.otpExpiresAt < new Date()) {
        throw new BadRequestException('Invalid or expired OTP');
      }

      if (dto.newPassword !== dto.confirmPassword) {
        throw new BadRequestException('Passwords do not match');
      }

      const saltRounds = parseInt(
        this.configService.get<string>('BCRYPT_SALT_ROUNDS') ?? '10',
        10,
      );

      user.passwordHash = await bcrypt.hash(dto.newPassword, saltRounds);
      user.otpCode = null;
      user.otpExpiresAt = null;

      await this.usersService.create(user);

      return { message: 'Password reset successfully' };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error('Error resetting password', (error as Error).stack);
      throw error;
    }
  }

  async socialLogin(dto: SocialLoginDto): Promise<AuthResponseDto> {
    try {
      let user = await this.usersService.findByEmail(dto.email ?? '');

      if (!user && dto.email) {
        const emailUser = await this.usersService.findByEmail(dto.email);
        if (emailUser) {
          emailUser.provider = dto.provider;
          emailUser.providerId = dto.providerId;
          user = await this.usersService.create(emailUser);
        }
      }

      if (!user) {
        const newUser = await this.usersService.create({
          email: dto.email ?? null,
          fullName: dto.fullName ?? null,
          provider: dto.provider,
          providerId: dto.providerId,
          role: Role.USER,
          isEmailVerified: true,
        } as Partial<UserEntity>);
        user = newUser;
      }

      const accessToken = this.generateJwt(user);

      return this.buildAuthResponse(user, accessToken);
    } catch (error) {
      this.logger.error('Error during social login', (error as Error).stack);
      throw error;
    }
  }

  private generateJwt(user: UserEntity): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }

  private buildAuthResponse(user: UserEntity, accessToken: string): AuthResponseDto {
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        fullName: user.fullName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        avatarUrl: user.avatarUrl,
      },
    };
  }
}
