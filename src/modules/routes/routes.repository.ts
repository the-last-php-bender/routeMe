import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RouteEntity } from './entities/route.entity';

@Injectable()
export class RoutesRepository {
  constructor(
    @InjectRepository(RouteEntity)
    private readonly repo: Repository<RouteEntity>,
  ) {}

  async findById(id: string): Promise<RouteEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async createRoute(data: Partial<RouteEntity>): Promise<RouteEntity> {
    const route = this.repo.create(data);
    return this.repo.save(route);
  }

  async updateRoute(
    id: string,
    data: Partial<RouteEntity>,
  ): Promise<RouteEntity> {
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({ where: { id } });
  }

  async findAll(
    page: number,
    limit: number,
  ): Promise<[RouteEntity[], number]> {
    return this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }
}
