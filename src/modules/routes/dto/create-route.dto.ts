import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, Min, IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class CreateRouteDto {
  @ApiProperty({ description: 'Route name', example: 'Route A - Main Gate to Old Arena' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Starting point', example: 'Main Gate' })
  @IsString()
  @IsNotEmpty()
  from: string;

  @ApiProperty({ description: 'Destination', example: 'Old Arena' })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({ description: 'Estimated travel time in minutes', example: 15 })
  @IsInt()
  @Min(1)
  etaMinutes: number;

  @ApiPropertyOptional({ description: 'Is primary route', default: true })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @ApiPropertyOptional({ description: 'Alternative route UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsUUID()
  alternativeRouteId?: string;
}
