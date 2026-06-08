import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { USERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UsersController],
  providers: [
    UsersService,
    {
      provide: USERS_SERVICE_TOKEN,
      useExisting: UsersService,
    },
    UsersRepository,
  ],
  exports: [
    {
      provide: USERS_SERVICE_TOKEN,
      useClass: UsersService,
    },
  ],
})
export class UsersModule {}
