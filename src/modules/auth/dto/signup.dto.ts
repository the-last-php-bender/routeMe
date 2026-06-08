import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsPhoneNumber,
  MinLength,
} from 'class-validator';

export class SignupDto {
  @ApiPropertyOptional({ description: 'Nigerian phone number', example: '+2348012345678' })
  @IsOptional()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({ description: 'Email address', example: 'user@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Password (min 8 characters)', example: 'StrongPass123' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @ApiPropertyOptional({ description: 'Full name', example: 'John Doe' })
  @IsOptional()
  @IsString()
  fullName?: string;
}
// Note: Validate in service that either (email + password) OR (phoneNumber) is present.
