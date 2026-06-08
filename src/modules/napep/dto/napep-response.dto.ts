import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class NapepDriverDto {
  @ApiProperty({ description: 'Driver ID', example: 'RCT-01' })
  driverId: string;

  @ApiProperty({ description: 'Full name', example: 'John Driver' })
  fullName: string;

  @ApiPropertyOptional({ description: 'Profile image URL', nullable: true })
  profileImageUrl: string | null;

  @ApiProperty({ description: 'Vehicle make', example: 'Toyota' })
  vehicleMake: string;

  @ApiProperty({ description: 'Vehicle model', example: 'Hiace' })
  vehicleModel: string;
}

export class NapepResponseDto {
  @ApiProperty({ description: 'Napep record UUID' })
  id: string;

  @ApiProperty({ description: 'Driver details' })
  driver: NapepDriverDto;

  @ApiProperty({ description: 'Latitude', example: 6.5244 })
  latitude: number;

  @ApiProperty({ description: 'Longitude', example: 3.3792 })
  longitude: number;

  @ApiProperty({ description: 'Availability status', example: true })
  isAvailable: boolean;

  @ApiProperty({ description: 'Distance in km', example: 2.5 })
  distanceKm: number;

  @ApiProperty({ description: 'Last seen timestamp' })
  lastSeenAt: Date;
}
