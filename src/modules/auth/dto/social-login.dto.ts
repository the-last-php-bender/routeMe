import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsEmail, IsOptional, IsNotEmpty } from 'class-validator';

export class SocialLoginDto {
  @ApiProperty({ description: 'OAuth provider', example: 'google', enum: ['google', 'apple', 'facebook'] })
  @IsEnum(['google', 'apple', 'facebook'])
  @IsNotEmpty()
  provider: 'google' | 'apple' | 'facebook';

  @ApiProperty({ description: 'Provider user ID', example: 'google-oauth-123456' })
  @IsString()
  @IsNotEmpty()
  providerId: string;

  @ApiPropertyOptional({ description: 'Email from provider', example: 'user@gmail.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Full name from provider', example: 'John Doe' })
  @IsOptional()
  @IsString()
  fullName?: string;
}
