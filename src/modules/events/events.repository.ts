import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEntity } from './entities/event.entity';

@Injectable()
export class EventsRepository {
  constructor(
    @InjectRepository(EventEntity)
    private readonly repo: Repository<EventEntity>,
  ) {}

  async findById(id: string): Promise<EventEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAllActive(
    page: number,
    limit: number,
  ): Promise<[EventEntity[], number]> {
    return this.repo.findAndCount({
      where: { isActive: true },
      skip: (page - 1) * limit,
      take: limit,
      order: { eventDate: 'ASC' },
    });
  }

  async createEvent(data: Partial<EventEntity>): Promise<EventEntity> {
    const event = this.repo.create(data);
    return this.repo.save(event);
  }

  async updateEvent(
    id: string,
    data: Partial<EventEntity>,
  ): Promise<EventEntity> {
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({ where: { id } });
  }
}
