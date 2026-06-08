import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { NapepRepository } from './napep.repository';
import { UpdateLocationDto } from './dto/update-location.dto';
import { NearestNapepDto } from './dto/nearest-napep.dto';
import { NapepResponseDto } from './dto/napep-response.dto';

@Injectable()
export class NapepService {
  private readonly logger = new Logger(NapepService.name);

  constructor(private readonly napepRepository: NapepRepository) {}

  async updateLocation(
    driverId: string,
    dto: UpdateLocationDto,
  ): Promise<{ message: string }> {
    try {
      await this.napepRepository.upsertLocation(
        driverId,
        dto.latitude,
        dto.longitude,
      );

      return { message: 'Location updated' };
    } catch (error) {
      this.logger.error(
        `Error updating location for driver ${driverId}`,
        (error as Error).stack,
      );
      throw error;
    }
  }

  async getNearestNapep(
    dto: NearestNapepDto,
  ): Promise<NapepResponseDto[]> {
    try {
      const allAvailable = await this.napepRepository.findAllAvailable();

      const radiusKm = dto.radiusKm ?? 5;

      const withDistance = allAvailable
        .map((napep) => {
          const distanceKm = this.calculateDistanceKm(
            dto.latitude,
            dto.longitude,
            Number(napep.latitude),
            Number(napep.longitude),
          );

          return {
            id: napep.id,
            driver: {
              driverId: napep.driver.driverId,
              fullName: napep.driver.fullName,
              profileImageUrl: napep.driver.profileImageUrl,
              vehicleMake: napep.driver.vehicleMake,
              vehicleModel: napep.driver.vehicleModel,
            },
            latitude: Number(napep.latitude),
            longitude: Number(napep.longitude),
            isAvailable: napep.isAvailable,
            distanceKm,
            lastSeenAt: napep.lastSeenAt,
          };
        })
        .filter((item) => item.distanceKm <= radiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 5);

      return withDistance;
    } catch (error) {
      this.logger.error('Error getting nearest napep', (error as Error).stack);
      throw error;
    }
  }

  // TODO: move to PostGIS for production scale
  private calculateDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const toRad = (deg: number): number => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
