import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EventResponseDto {
  @ApiProperty({ description: 'Event UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Event title', example: 'Mega Festival' })
  title: string;

  @ApiPropertyOptional({ description: 'Event description', example: 'Annual mega festival' })
  description: string | null;

  @ApiProperty({ description: 'Event image URL', example: 'https://example.com/event.jpg' })
  imageUrl: string;

  @ApiProperty({ description: 'Event date', example: '2026-12-25' })
  eventDate: Date;

  @ApiProperty({ description: 'Active status', example: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;
}
