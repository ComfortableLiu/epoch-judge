import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@epoch-judge/db';
import type { JudgeNodeResponse, SystemConfigResponse } from '@epoch-judge/shared';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { PrismaService } from '../prisma/prisma.service';
import {
  JudgeNodeResponseDto,
  SystemConfigResponseDto,
} from './admin-responses.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('judge-nodes')
  @ApiOperation({ summary: 'List all judge nodes and their status' })
  @ApiOkResponse({ type: [JudgeNodeResponseDto] })
  async judgeNodes(): Promise<JudgeNodeResponse[]> {
    const nodes = await this.prisma.client.judgeNode.findMany({
      orderBy: { lastHeartbeat: 'desc' },
    });
    return nodes.map((node) => ({
      ...node,
      lastHeartbeat: node.lastHeartbeat.toISOString(),
    }));
  }

  @Get('config')
  @ApiOperation({ summary: 'Get all system configuration entries' })
  @ApiOkResponse({ type: [SystemConfigResponseDto] })
  async getConfig(): Promise<SystemConfigResponse[]> {
    const rows = await this.prisma.client.systemConfig.findMany();
    return rows.map((row) => ({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  @Put('config')
  @ApiOperation({ summary: 'Set a system configuration entry' })
  @ApiBody({ schema: { type: 'object', properties: { key: { type: 'string' }, value: { type: 'string' } }, required: ['key', 'value'] } })
  @ApiOkResponse({ type: SystemConfigResponseDto })
  async setConfig(
    @Body() body: { key: string; value: string },
  ): Promise<SystemConfigResponse> {
    const row = await this.prisma.client.systemConfig.upsert({
      where: { key: body.key },
      create: body,
      update: { value: body.value },
    });
    return { ...row, updatedAt: row.updatedAt.toISOString() };
  }
}
