import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NapepService } from './napep.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/constants/roles.enum';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UpdateLocationDto } from './dto/update-location.dto';
import { NearestNapepDto } from './dto/nearest-napep.dto';
import { NapepResponseDto } from './dto/napep-response.dto';
import { Inject } from '@nestjs/common';
import { DRIVERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { IDriversService } from '../../common/interfaces/drivers-service.interface';

@ApiTags('napep')
@ApiBearerAuth()
@Controller('napep')
export class NapepController {
  constructor(
    private readonly napepService: NapepService,
    @Inject(DRIVERS_SERVICE_TOKEN) private readonly driversService: IDriversService,
  ) {}

  @Post('location')
  @Roles(Role.DRIVER)
  @ApiOperation({ summary: 'Update own location (driver only)' })
  @ApiResponse({ status: 201, description: 'Location updated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateLocation(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateLocationDto,
  ): Promise<{ message: string }> {
    const driver = await this.driversService.findByUserId(user.sub);
    if (!driver) {
      return this.napepService.updateLocation(user.sub, dto);
    }
    return this.napepService.updateLocation(driver.id, dto);
  }

  @Get('nearest')
  @Roles(Role.USER, Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get nearest available napeps' })
  @ApiResponse({ status: 200, description: 'Nearest napeps list' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getNearestNapep(
    @Query() dto: NearestNapepDto,
  ): Promise<NapepResponseDto[]> {
    return this.napepService.getNearestNapep(dto);
  }
}
