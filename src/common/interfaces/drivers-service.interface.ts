import { DriverResponseDto } from '../../modules/drivers/dto/driver-response.dto';

export interface IDriversService {
  findByUserId(userId: string): Promise<DriverResponseDto | null>;
  findByDriverId(driverId: string): Promise<DriverResponseDto>;
}
