import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class OperationalAxisDto {
  @ApiProperty({ description: 'Route UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Route name', example: 'Main Gate to Old Arena' })
  name: string;

  @ApiProperty({ description: 'Starting point', example: 'Main Gate' })
  from: string;

  @ApiProperty({ description: 'Destination', example: 'Old Arena' })
  to: string;

  @ApiProperty({ description: 'Estimated travel time in minutes', example: 15 })
  etaMinutes: number;
}

export class DriverResponseDto {
  @ApiProperty({ description: 'Driver UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Unique driver ID', example: 'RCT-01' })
  driverId: string;

  @ApiProperty({ description: 'Full name', example: 'John Driver' })
  fullName: string;

  @ApiProperty({ description: 'Phone number', example: '+2348012345678' })
  phoneNumber: string;

  @ApiProperty({ description: 'License number', example: 'RCT-LIC-001' })
  licenseNumber: string;

  @ApiProperty({ description: 'Tricycle registration number', example: 'RCT-TRI-001' })
  tricycleRegNumber: string;

  @ApiProperty({ description: 'Vehicle make', example: 'Toyota' })
  vehicleMake: string;

  @ApiProperty({ description: 'Vehicle model', example: 'Hiace' })
  vehicleModel: string;

  @ApiPropertyOptional({ description: 'Vehicle image URL', example: 'https://example.com/vehicle.jpg' })
  vehicleImageUrl: string | null;

  @ApiPropertyOptional({ description: 'Profile image URL', example: 'https://example.com/profile.jpg' })
  profileImageUrl: string | null;

  @ApiProperty({ description: 'Operational axis' })
  operationalAxis: OperationalAxisDto;

  @ApiProperty({ description: 'Approval status', example: false })
  isApproved: boolean;

  @ApiPropertyOptional({ description: 'Validity date', nullable: true })
  validUntil: Date | null;

  @ApiProperty({ description: 'Registration date' })
  createdAt: Date;
}
