import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class AlternativeRouteDto {
  @ApiProperty({ description: 'Route UUID' })
  id: string;

  @ApiProperty({ description: 'Route name' })
  name: string;

  @ApiProperty({ description: 'Starting point' })
  from: string;

  @ApiProperty({ description: 'Destination' })
  to: string;

  @ApiProperty({ description: 'Estimated travel time in minutes' })
  etaMinutes: number;
}

export class RouteResponseDto {
  @ApiProperty({ description: 'Route UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Route name', example: 'Route A - Main Gate to Old Arena' })
  name: string;

  @ApiProperty({ description: 'Starting point', example: 'Main Gate' })
  from: string;

  @ApiProperty({ description: 'Destination', example: 'Old Arena' })
  to: string;

  @ApiProperty({ description: 'Estimated travel time in minutes', example: 15 })
  etaMinutes: number;

  @ApiProperty({ description: 'Is primary route', example: true })
  isPrimary: boolean;

  @ApiProperty({ description: 'Is route active', example: true })
  isActive: boolean;

  @ApiPropertyOptional({ description: 'Alternative route', nullable: true })
  alternativeRoute: AlternativeRouteDto | null;
}
