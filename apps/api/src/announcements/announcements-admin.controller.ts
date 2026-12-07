import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@epoch-judge/db';
import type {
  AdminAnnouncementResponse,
  AnnouncementListResponse,
  OkResponse,
} from '@epoch-judge/shared';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { OkResponseDto } from '../common/api-responses.dto';
import {
  AnnouncementsService,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from './announcements.service';
import {
  AdminAnnouncementResponseDto,
  AnnouncementListResponseDto,
} from './announcements-responses.dto';

@ApiTags('admin/announcements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/announcements')
export class AnnouncementsAdminController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Get()
  @ApiOkResponse({ type: AnnouncementListResponseDto })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<AnnouncementListResponse> {
    const p = Math.max(1, Number.parseInt(page ?? '1', 10) || 1);
    const l = Math.min(100, Math.max(1, Number.parseInt(limit ?? '20', 10) || 20));
    return this.announcements.listAdmin(p, l);
  }

  @Post()
  @ApiCreatedResponse({ type: AdminAnnouncementResponseDto })
  create(
    @Body() dto: CreateAnnouncementDto,
    @Req() req: { user: { id: string } },
  ): Promise<AdminAnnouncementResponse> {
    return this.announcements.createAdmin(dto, req.user.id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: AdminAnnouncementResponseDto })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAnnouncementDto,
  ): Promise<AdminAnnouncementResponse> {
    return this.announcements.updateAdmin(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ type: OkResponseDto })
  delete(@Param('id') id: string): Promise<OkResponse> {
    return this.announcements.deleteAdmin(id);
  }
}
