import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AnnouncementResponse } from '@epoch-judge/shared';
import { AnnouncementsService } from './announcements.service';
import { AnnouncementResponseDto } from './announcements-responses.dto';

@ApiTags('announcements')
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Get('active')
  @ApiOkResponse({ type: [AnnouncementResponseDto] })
  getActive(): Promise<AnnouncementResponse[]> {
    return this.announcements.getActive();
  }
}
