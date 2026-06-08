import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DriversService } from './drivers.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { DriverResponseDto } from './dto/driver-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@ApiTags('drivers')
@ApiBearerAuth()
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post('register')
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Register as a driver' })
  @ApiResponse({ status: 201, type: DriverResponseDto, description: 'Driver registered' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Conflict - already registered' })
  register(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateDriverDto,
  ): Promise<DriverResponseDto> {
    return this.driversService.registerDriver(user.sub, dto);
  }

  @Get('me')
  @Roles(Role.DRIVER)
  @ApiOperation({ summary: 'Get own driver profile' })
  @ApiResponse({ status: 200, type: DriverResponseDto, description: 'Driver profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  getMyProfile(@CurrentUser() user: JwtPayload): Promise<DriverResponseDto> {
    return this.driversService.getMyDriverProfile(user.sub);
  }

  @Patch('me')
  @Roles(Role.DRIVER)
  @ApiOperation({ summary: 'Update own driver profile' })
  @ApiResponse({ status: 200, type: DriverResponseDto, description: 'Driver profile updated' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  updateMyProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateDriverDto,
  ): Promise<DriverResponseDto> {
    return this.driversService.updateDriver(user.sub, user.sub, dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all drivers (paginated) - admin only' })
  @ApiResponse({ status: 200, description: 'Paginated drivers list' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  getAllDrivers(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<DriverResponseDto>> {
    return this.driversService.getAllDrivers(pagination);
  }

  @Patch(':id/approve')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Approve a driver - admin only' })
  @ApiResponse({ status: 200, type: DriverResponseDto, description: 'Driver approved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  approveDriver(@Param('id') id: string): Promise<DriverResponseDto> {
    return this.driversService.approveDriver(id);
  }
}
