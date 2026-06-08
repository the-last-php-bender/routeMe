import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RoutesService } from './routes.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { RouteResponseDto } from './dto/route-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@ApiTags('routes')
@ApiBearerAuth()
@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Get()
  @Roles(Role.USER, Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get all routes (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated routes list' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getAllRoutes(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<RouteResponseDto>> {
    return this.routesService.getAllRoutes(pagination);
  }

  @Get(':id')
  @Roles(Role.USER, Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get single route by ID' })
  @ApiResponse({ status: 200, type: RouteResponseDto, description: 'Route details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  getRouteById(@Param('id') id: string): Promise<RouteResponseDto> {
    return this.routesService.getRouteById(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new route - admin only' })
  @ApiResponse({ status: 201, type: RouteResponseDto, description: 'Route created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  createRoute(@Body() dto: CreateRouteDto): Promise<RouteResponseDto> {
    return this.routesService.createRoute(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a route - admin only' })
  @ApiResponse({ status: 200, type: RouteResponseDto, description: 'Route updated' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  updateRoute(
    @Param('id') id: string,
    @Body() dto: UpdateRouteDto,
  ): Promise<RouteResponseDto> {
    return this.routesService.updateRoute(id, dto);
  }

  @Post(':id/bottleneck')
  @Roles(Role.USER, Role.DRIVER)
  @ApiOperation({ summary: 'Report a bottleneck on a route' })
  @ApiResponse({ status: 201, description: 'Bottleneck reported' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  reportBottleneck(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ message: string }> {
    return this.routesService.reportBottleneck(id, user.sub);
  }
}
