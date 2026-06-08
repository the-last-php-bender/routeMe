import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsPhoneNumber,
  IsUUID,
  IsOptional,
  IsUrl,
} from 'class-validator';

export class CreateDriverDto {
  @ApiProperty({ description: 'Full name', example: 'John Driver' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ description: 'Nigerian phone number', example: '+2348012345678' })
  @IsPhoneNumber('NG')
  phoneNumber: string;

  @ApiProperty({ description: 'Drivers license number', example: 'RCT-LIC-001' })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({ description: 'Tricycle registration number', example: 'RCT-TRI-001' })
  @IsString()
  @IsNotEmpty()
  tricycleRegNumber: string;

  @ApiProperty({ description: 'Vehicle make', example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  vehicleMake: string;

  @ApiProperty({ description: 'Vehicle model', example: 'Hiace' })
  @IsString()
  @IsNotEmpty()
  vehicleModel: string;

  @ApiPropertyOptional({ description: 'Vehicle image URL', example: 'https://example.com/vehicle.jpg' })
  @IsOptional()
  @IsUrl()
  vehicleImageUrl?: string;

  @ApiPropertyOptional({ description: 'Profile image URL', example: 'https://example.com/profile.jpg' })
  @IsOptional()
  @IsUrl()
  profileImageUrl?: string;

  @ApiProperty({ description: 'Operational axis (route UUID)', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  operationalAxisId: string;
}
