import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NapepEntity } from './entities/napep.entity';
import { NapepController } from './napep.controller';
import { NapepService } from './napep.service';
import { NapepRepository } from './napep.repository';
import { DriversModule } from '../drivers/drivers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([NapepEntity]),
    DriversModule,
  ],
  controllers: [NapepController],
  providers: [NapepService, NapepRepository],
})
export class NapepModule {}
