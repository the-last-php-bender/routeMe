import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NapepEntity } from './entities/napep.entity';

@Injectable()
export class NapepRepository {
  constructor(
    @InjectRepository(NapepEntity)
    private readonly repo: Repository<NapepEntity>,
  ) {}

  async findByDriverId(driverId: string): Promise<NapepEntity | null> {
    return this.repo.findOne({
      where: { driverId },
      relations: { driver: true },
    });
  }

  async findAllAvailable(): Promise<NapepEntity[]> {
    return this.repo.find({
      where: { isAvailable: true },
      relations: { driver: true },
    });
  }

  async upsertLocation(
    driverId: string,
    latitude: number,
    longitude: number,
  ): Promise<NapepEntity> {
    const existing = await this.repo.findOne({ where: { driverId } });

    if (existing) {
      existing.latitude = latitude;
      existing.longitude = longitude;
      existing.lastSeenAt = new Date();
      return this.repo.save(existing);
    }

    const entity = this.repo.create({
      driverId,
      latitude,
      longitude,
      lastSeenAt: new Date(),
      isAvailable: true,
    });
    return this.repo.save(entity);
  }
}
