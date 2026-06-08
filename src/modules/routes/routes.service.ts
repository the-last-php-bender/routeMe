import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { RoutesRepository } from './routes.repository';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { RouteResponseDto } from './dto/route-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { RouteEntity } from './entities/route.entity';

@Injectable()
export class RoutesService {
  private readonly logger = new Logger(RoutesService.name);

  constructor(private readonly routesRepository: RoutesRepository) {}

  async getAllRoutes(
    pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<RouteResponseDto>> {
    try {
      const [routes, total] = await this.routesRepository.findAll(
        pagination.page,
        pagination.limit,
      );

      const data = await Promise.all(
        routes.map((route) => this.toRouteResponseDto(route)),
      );

      return new PaginatedResponseDto<RouteResponseDto>(
        data,
        total,
        pagination.page,
        pagination.limit,
      );
    } catch (error) {
      this.logger.error('Error getting all routes', (error as Error).stack);
      throw error;
    }
  }

  async getRouteById(id: string): Promise<RouteResponseDto> {
    try {
      const route = await this.routesRepository.findById(id);

      if (!route) {
        throw new NotFoundException('Route not found');
      }

      return this.toRouteResponseDto(route);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error getting route ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async createRoute(dto: CreateRouteDto): Promise<RouteResponseDto> {
    try {
      const route = await this.routesRepository.createRoute({
        name: dto.name,
        from: dto.from,
        to: dto.to,
        etaMinutes: dto.etaMinutes,
        isPrimary: dto.isPrimary ?? true,
        alternativeRouteId: dto.alternativeRouteId ?? null,
      } as Partial<RouteEntity>);

      return this.toRouteResponseDto(route);
    } catch (error) {
      this.logger.error('Error creating route', (error as Error).stack);
      throw error;
    }
  }

  async updateRoute(
    id: string,
    dto: UpdateRouteDto,
  ): Promise<RouteResponseDto> {
    try {
      const route = await this.routesRepository.findById(id);

      if (!route) {
        throw new NotFoundException('Route not found');
      }

      const updateData: Partial<RouteEntity> = {};
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.from !== undefined) updateData.from = dto.from;
      if (dto.to !== undefined) updateData.to = dto.to;
      if (dto.etaMinutes !== undefined) updateData.etaMinutes = dto.etaMinutes;
      if (dto.isPrimary !== undefined) updateData.isPrimary = dto.isPrimary;
      if (dto.alternativeRouteId !== undefined)
        updateData.alternativeRouteId = dto.alternativeRouteId;

      const updatedRoute = await this.routesRepository.updateRoute(id, updateData);

      return this.toRouteResponseDto(updatedRoute);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error updating route ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async reportBottleneck(
    routeId: string,
    userId: string,
  ): Promise<{ message: string }> {
    try {
      this.logger.warn(
        `Bottleneck reported on route ${routeId} by user ${userId}`,
      );
      // TODO: persist to a dedicated bottleneck_reports table in a future task
      return { message: 'Bottleneck reported. Thank you.' };
    } catch (error) {
      this.logger.error('Error reporting bottleneck', (error as Error).stack);
      throw error;
    }
  }

  private async toRouteResponseDto(
    route: RouteEntity,
  ): Promise<RouteResponseDto> {
    let alternativeRoute: AlternativeRouteInfo | null = null;

    if (route.alternativeRouteId) {
      try {
        const alt = await route.alternativeRoute;
        if (alt) {
          alternativeRoute = {
            id: alt.id,
            name: alt.name,
            from: alt.from,
            to: alt.to,
            etaMinutes: alt.etaMinutes,
          };
        }
      } catch {
        const altEntity = await this.routesRepository.findById(
          route.alternativeRouteId,
        );
        if (altEntity) {
          alternativeRoute = {
            id: altEntity.id,
            name: altEntity.name,
            from: altEntity.from,
            to: altEntity.to,
            etaMinutes: altEntity.etaMinutes,
          };
        }
      }
    }

    return {
      id: route.id,
      name: route.name,
      from: route.from,
      to: route.to,
      etaMinutes: route.etaMinutes,
      isPrimary: route.isPrimary,
      isActive: route.isActive,
      alternativeRoute,
    };
  }
}

interface AlternativeRouteInfo {
  id: string;
  name: string;
  from: string;
  to: string;
  etaMinutes: number;
}
