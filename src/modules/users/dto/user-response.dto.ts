import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ description: 'User UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Full name', example: 'John Doe', nullable: true })
  fullName: string | null;

  @ApiProperty({ description: 'Email address', example: 'user@example.com', nullable: true })
  email: string | null;

  @ApiProperty({ description: 'Phone number', example: '+2348012345678', nullable: true })
  phoneNumber: string | null;

  @ApiProperty({ description: 'User role', example: 'user' })
  role: string;

  @ApiProperty({ description: 'Email verified status', example: false })
  isEmailVerified: boolean;

  @ApiProperty({ description: 'Avatar URL', example: 'https://example.com/avatar.jpg', nullable: true })
  avatarUrl: string | null;

  @ApiProperty({ description: 'Account creation date' })
  createdAt: Date;
}
