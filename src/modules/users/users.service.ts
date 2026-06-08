import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { USERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { IUsersService } from '../../common/interfaces/users-service.interface';
import { UserEntity } from './entities/user.entity';
import { UsersRepository } from './users.repository';
import { UserResponseDto } from './dto/user-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@Injectable()
export class UsersService implements IUsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly usersRepository: UsersRepository) {}

  async findById(id: string): Promise<UserResponseDto> {
    try {
      const user = await this.usersRepository.findById(id);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return this.toUserResponseDto(user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error finding user by id ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    try {
      return this.usersRepository.findByEmail(email);
    } catch (error) {
      this.logger.error(`Error finding user by email ${email}`, (error as Error).stack);
      throw error;
    }
  }

  async findByPhone(phone: string): Promise<UserEntity | null> {
    try {
      return this.usersRepository.findByPhone(phone);
    } catch (error) {
      this.logger.error(`Error finding user by phone ${phone}`, (error as Error).stack);
      throw error;
    }
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    try {
      return this.usersRepository.createUser(data);
    } catch (error) {
      this.logger.error('Error creating user', (error as Error).stack);
      throw error;
    }
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    try {
      const user = await this.usersRepository.findById(userId);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return this.toUserResponseDto(user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error getting profile for user ${userId}`, (error as Error).stack);
      throw error;
    }
  }

  async updateProfile(
    userId: string,
    dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    try {
      const user = await this.usersRepository.findById(userId);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const updateData: Partial<UserEntity> = {};
      if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
      if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
      if (dto.avatarUrl !== undefined) updateData.avatarUrl = dto.avatarUrl;

      const updatedUser = await this.usersRepository.updateUser(userId, updateData);

      return this.toUserResponseDto(updatedUser);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error updating profile for user ${userId}`, (error as Error).stack);
      throw error;
    }
  }

  async updateAvatar(
    userId: string,
    avatarUrl: string,
  ): Promise<UserResponseDto> {
    try {
      const user = await this.usersRepository.findById(userId);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const updatedUser = await this.usersRepository.updateUser(userId, {
        avatarUrl,
      } as Partial<UserEntity>);

      return this.toUserResponseDto(updatedUser);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error updating avatar for user ${userId}`, (error as Error).stack);
      throw error;
    }
  }

  async getAllUsers(
    pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    try {
      const [users, total] = await this.usersRepository.findAll(
        pagination.page,
        pagination.limit,
      );

      const data = users.map((user) => this.toUserResponseDto(user));

      return new PaginatedResponseDto<UserResponseDto>(
        data,
        total,
        pagination.page,
        pagination.limit,
      );
    } catch (error) {
      this.logger.error('Error getting all users', (error as Error).stack);
      throw error;
    }
  }

  private toUserResponseDto(user: UserEntity): UserResponseDto {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };
  }
}
