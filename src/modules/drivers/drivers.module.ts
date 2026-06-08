import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverEntity } from './entities/driver.entity';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';
import { DriversRepository } from './drivers.repository';
import { DRIVERS_SERVICE_TOKEN, USERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DriverEntity]),
    UsersModule,
  ],
  controllers: [DriversController],
  providers: [
    DriversService,
    {
      provide: DRIVERS_SERVICE_TOKEN,
      useExisting: DriversService,
    },
    DriversRepository,
  ],
  exports: [
    {
      provide: DRIVERS_SERVICE_TOKEN,
      useExisting: DriversService,
    },
  ],
})
export class DriversModule {}
