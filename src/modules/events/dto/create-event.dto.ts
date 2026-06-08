import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUrl, IsDateString } from 'class-validator';

export class CreateEventDto {
  @ApiProperty({ description: 'Event title', example: 'Mega Festival' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Event description', example: 'Annual mega festival' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Event image URL', example: 'https://example.com/event.jpg' })
  @IsUrl()
  @IsNotEmpty()
  imageUrl: string;

  @ApiProperty({ description: 'Event date', example: '2026-12-25' })
  @IsDateString()
  @IsNotEmpty()
  eventDate: string;
}
