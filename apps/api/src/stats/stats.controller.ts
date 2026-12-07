import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { PlatformStatsResponse } from '@epoch-judge/shared';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { Role } from '@prisma/client';
import { StatsService } from './stats.service';
import { PlatformStatsResponseDto } from './stats-responses.dto';

@ApiTags('Stats')
@Controller('stats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get()
  @ApiOperation({ summary: '获取平台统计数据（管理员）' })
  @ApiOkResponse({ type: PlatformStatsResponseDto })
  async getStats(): Promise<PlatformStatsResponse> {
    return this.statsService.getStats();
  }
}
