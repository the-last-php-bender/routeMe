import {
  Injectable,
  Inject,
  Logger,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DRIVERS_SERVICE_TOKEN, USERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { IDriversService } from '../../common/interfaces/drivers-service.interface';
import { IUsersService } from '../../common/interfaces/users-service.interface';
import { DriverEntity } from './entities/driver.entity';
import { DriversRepository } from './drivers.repository';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { DriverResponseDto } from './dto/driver-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { RouteEntity } from '../routes/entities/route.entity';

@Injectable()
export class DriversService implements IDriversService {
  private readonly logger = new Logger(DriversService.name);

  constructor(
    private readonly driversRepository: DriversRepository,
    @Inject(USERS_SERVICE_TOKEN) private readonly usersService: IUsersService,
    private readonly dataSource: DataSource,
  ) {}

  async registerDriver(
    userId: string,
    dto: CreateDriverDto,
  ): Promise<DriverResponseDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingDriver = await this.driversRepository.findByUserId(userId);
      if (existingDriver) {
        throw new ConflictException('User already registered as driver');
      }

      const driverCount = await this.driversRepository.countDrivers();
      const driverId = `RCT-${String(driverCount + 1).padStart(2, '0')}`;

      const driver = queryRunner.manager.create(DriverEntity, {
        userId,
        driverId,
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        licenseNumber: dto.licenseNumber,
        tricycleRegNumber: dto.tricycleRegNumber,
        vehicleMake: dto.vehicleMake,
        vehicleModel: dto.vehicleModel,
        vehicleImageUrl: dto.vehicleImageUrl ?? null,
        profileImageUrl: dto.profileImageUrl ?? null,
        operationalAxisId: dto.operationalAxisId,
      });

      const savedDriver = await queryRunner.manager.save(DriverEntity, driver);
      await queryRunner.commitTransaction();

      return this.toDriverResponseDto(savedDriver);
    } catch (error) {
      await queryRunner.rollbackTransaction();

      if (
        error instanceof ConflictException
      ) {
        throw error;
      }
      this.logger.error('Error registering driver', (error as Error).stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getDriverProfile(driverId: string): Promise<DriverResponseDto> {
    try {
      const driver = await this.driversRepository.findById(driverId);

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      return this.toDriverResponseDto(driver);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error getting driver profile ${driverId}`, (error as Error).stack);
      throw error;
    }
  }

  async getMyDriverProfile(userId: string): Promise<DriverResponseDto> {
    try {
      const driver = await this.driversRepository.findByUserId(userId);

      if (!driver) {
        throw new NotFoundException('Driver profile not found. Register first.');
      }

      return this.toDriverResponseDto(driver);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error getting driver profile for user ${userId}`, (error as Error).stack);
      throw error;
    }
  }

  async updateDriver(
    driverId: string,
    userId: string,
    dto: UpdateDriverDto,
  ): Promise<DriverResponseDto> {
    try {
      const driver = await this.driversRepository.findById(driverId);

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      if (driver.userId !== userId) {
        throw new ForbiddenException('You can only update your own driver profile');
      }

      const updateData: Partial<DriverEntity> = {};
      if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
      if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
      if (dto.licenseNumber !== undefined) updateData.licenseNumber = dto.licenseNumber;
      if (dto.tricycleRegNumber !== undefined) updateData.tricycleRegNumber = dto.tricycleRegNumber;
      if (dto.vehicleMake !== undefined) updateData.vehicleMake = dto.vehicleMake;
      if (dto.vehicleModel !== undefined) updateData.vehicleModel = dto.vehicleModel;
      if (dto.vehicleImageUrl !== undefined) updateData.vehicleImageUrl = dto.vehicleImageUrl;
      if (dto.profileImageUrl !== undefined) updateData.profileImageUrl = dto.profileImageUrl;
      if (dto.operationalAxisId !== undefined) updateData.operationalAxisId = dto.operationalAxisId;

      const updatedDriver = await this.driversRepository.updateDriver(driverId, updateData);

      return this.toDriverResponseDto(updatedDriver);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      this.logger.error(`Error updating driver ${driverId}`, (error as Error).stack);
      throw error;
    }
  }

  async approveDriver(driverId: string): Promise<DriverResponseDto> {
    try {
      const driver = await this.driversRepository.findById(driverId);

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);

      const updatedDriver = await this.driversRepository.updateDriver(driverId, {
        isApproved: true,
        validUntil,
      } as Partial<DriverEntity>);

      return this.toDriverResponseDto(updatedDriver);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error approving driver ${driverId}`, (error as Error).stack);
      throw error;
    }
  }

  async getAllDrivers(
    pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<DriverResponseDto>> {
    try {
      const [drivers, total] = await this.driversRepository.findAll(
        pagination.page,
        pagination.limit,
      );

      const data = await Promise.all(
        drivers.map((driver) => this.toDriverResponseDto(driver)),
      );

      return new PaginatedResponseDto<DriverResponseDto>(
        data,
        total,
        pagination.page,
        pagination.limit,
      );
    } catch (error) {
      this.logger.error('Error getting all drivers', (error as Error).stack);
      throw error;
    }
  }

  async findByUserId(userId: string): Promise<DriverResponseDto | null> {
    try {
      const driver = await this.driversRepository.findByUserId(userId);

      if (!driver) {
        return null;
      }

      return this.toDriverResponseDto(driver);
    } catch (error) {
      this.logger.error(`Error finding driver by userId ${userId}`, (error as Error).stack);
      throw error;
    }
  }

  async findByDriverId(driverId: string): Promise<DriverResponseDto> {
    try {
      const driver = await this.driversRepository.findByDriverId(driverId);

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      return this.toDriverResponseDto(driver);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error finding driver by driverId ${driverId}`, (error as Error).stack);
      throw error;
    }
  }

  private async toDriverResponseDto(driver: DriverEntity): Promise<DriverResponseDto> {
    let operationalAxis: RouteEntity | null = null;

    if (driver.operationalAxis) {
      operationalAxis = await Promise.resolve(driver.operationalAxis);
    }

    if (!operationalAxis && driver.operationalAxisId) {
      operationalAxis = await this.dataSource
        .getRepository(RouteEntity)
        .findOne({ where: { id: driver.operationalAxisId } });
    }

    return {
      id: driver.id,
      driverId: driver.driverId,
      fullName: driver.fullName,
      phoneNumber: driver.phoneNumber,
      licenseNumber: driver.licenseNumber,
      tricycleRegNumber: driver.tricycleRegNumber,
      vehicleMake: driver.vehicleMake,
      vehicleModel: driver.vehicleModel,
      vehicleImageUrl: driver.vehicleImageUrl,
      profileImageUrl: driver.profileImageUrl,
      operationalAxis: operationalAxis
        ? {
            id: operationalAxis.id,
            name: operationalAxis.name,
            from: operationalAxis.from,
            to: operationalAxis.to,
            etaMinutes: operationalAxis.etaMinutes,
          }
        : { id: '', name: '', from: '', to: '', etaMinutes: 0 },
      isApproved: driver.isApproved,
      validUntil: driver.validUntil,
      createdAt: driver.createdAt,
    };
  }
}
