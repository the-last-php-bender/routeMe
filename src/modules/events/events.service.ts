import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EventsRepository } from './events.repository';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventResponseDto } from './dto/event-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { EventEntity } from './entities/event.entity';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly eventsRepository: EventsRepository) {}

  async getAllActiveEvents(
    pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<EventResponseDto>> {
    try {
      const [events, total] = await this.eventsRepository.findAllActive(
        pagination.page,
        pagination.limit,
      );

      const data = events.map((event) => this.toEventResponseDto(event));

      return new PaginatedResponseDto<EventResponseDto>(
        data,
        total,
        pagination.page,
        pagination.limit,
      );
    } catch (error) {
      this.logger.error('Error getting active events', (error as Error).stack);
      throw error;
    }
  }

  async getEventById(id: string): Promise<EventResponseDto> {
    try {
      const event = await this.eventsRepository.findById(id);

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      return this.toEventResponseDto(event);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error getting event ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async createEvent(dto: CreateEventDto): Promise<EventResponseDto> {
    try {
      const event = await this.eventsRepository.createEvent({
        title: dto.title,
        description: dto.description ?? null,
        imageUrl: dto.imageUrl,
        eventDate: new Date(dto.eventDate),
      } as Partial<EventEntity>);

      return this.toEventResponseDto(event);
    } catch (error) {
      this.logger.error('Error creating event', (error as Error).stack);
      throw error;
    }
  }

  async updateEvent(
    id: string,
    dto: UpdateEventDto,
  ): Promise<EventResponseDto> {
    try {
      const event = await this.eventsRepository.findById(id);

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      const updateData: Partial<EventEntity> = {};
      if (dto.title !== undefined) updateData.title = dto.title;
      if (dto.description !== undefined) updateData.description = dto.description;
      if (dto.imageUrl !== undefined) updateData.imageUrl = dto.imageUrl;
      if (dto.eventDate !== undefined) updateData.eventDate = new Date(dto.eventDate);

      const updatedEvent = await this.eventsRepository.updateEvent(id, updateData);

      return this.toEventResponseDto(updatedEvent);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error updating event ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async deactivateEvent(id: string): Promise<{ message: string }> {
    try {
      const event = await this.eventsRepository.findById(id);

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      await this.eventsRepository.updateEvent(id, {
        isActive: false,
      } as Partial<EventEntity>);

      return { message: 'Event deactivated successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error deactivating event ${id}`, (error as Error).stack);
      throw error;
    }
  }

  private toEventResponseDto(event: EventEntity): EventResponseDto {
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      imageUrl: event.imageUrl,
      eventDate: event.eventDate,
      isActive: event.isActive,
      createdAt: event.createdAt,
    };
  }
}
