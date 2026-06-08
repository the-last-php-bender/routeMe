import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, Length, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Email address', example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: '4-digit OTP code', example: '1234' })
  @IsString()
  @Length(4, 4)
  otp: string;

  @ApiProperty({ description: 'New password (min 8 characters)', example: 'NewStrongPass123' })
  @IsString()
  @MinLength(8)
  newPassword: string;

  @ApiProperty({ description: 'Confirm new password', example: 'NewStrongPass123' })
  @IsString()
  @MinLength(8)
  confirmPassword: string;
}
