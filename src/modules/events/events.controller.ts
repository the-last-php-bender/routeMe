import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/constants/roles.enum';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventResponseDto } from './dto/event-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@ApiTags('events')
@ApiBearerAuth()
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @Roles(Role.USER, Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get all active events (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated active events' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getAllActiveEvents(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<EventResponseDto>> {
    return this.eventsService.getAllActiveEvents(pagination);
  }

  @Get(':id')
  @Roles(Role.USER, Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get single event by ID' })
  @ApiResponse({ status: 200, type: EventResponseDto, description: 'Event details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  getEventById(@Param('id') id: string): Promise<EventResponseDto> {
    return this.eventsService.getEventById(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new event - admin only' })
  @ApiResponse({ status: 201, type: EventResponseDto, description: 'Event created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  createEvent(@Body() dto: CreateEventDto): Promise<EventResponseDto> {
    return this.eventsService.createEvent(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update an event - admin only' })
  @ApiResponse({ status: 200, type: EventResponseDto, description: 'Event updated' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  updateEvent(
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
  ): Promise<EventResponseDto> {
    return this.eventsService.updateEvent(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Deactivate an event - admin only' })
  @ApiResponse({ status: 200, description: 'Event deactivated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  deactivateEvent(@Param('id') id: string): Promise<{ message: string }> {
    return this.eventsService.deactivateEvent(id);
  }
}
