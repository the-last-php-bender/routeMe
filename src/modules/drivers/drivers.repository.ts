import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DriverEntity } from './entities/driver.entity';

@Injectable()
export class DriversRepository {
  constructor(
    @InjectRepository(DriverEntity)
    private readonly repo: Repository<DriverEntity>,
  ) {}

  async findById(id: string): Promise<DriverEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: { operationalAxis: true },
    });
  }

  async findByUserId(userId: string): Promise<DriverEntity | null> {
    return this.repo.findOne({
      where: { userId },
      relations: { operationalAxis: true },
    });
  }

  async findByDriverId(driverId: string): Promise<DriverEntity | null> {
    return this.repo.findOne({
      where: { driverId },
      relations: { operationalAxis: true },
    });
  }

  async countDrivers(): Promise<number> {
    return this.repo.count();
  }

  async createDriver(data: Partial<DriverEntity>): Promise<DriverEntity> {
    const driver = this.repo.create(data);
    return this.repo.save(driver);
  }

  async updateDriver(
    id: string,
    data: Partial<DriverEntity>,
  ): Promise<DriverEntity> {
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({
      where: { id },
      relations: { operationalAxis: true },
    });
  }

  async findAll(
    page: number,
    limit: number,
  ): Promise<[DriverEntity[], number]> {
    return this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: { operationalAxis: true },
      order: { createdAt: 'DESC' },
    });
  }
}
