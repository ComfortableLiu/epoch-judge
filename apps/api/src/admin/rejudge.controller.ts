import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@epoch-judge/db';
import type {
  RejudgeCandidateResponse,
  RejudgeExecuteResponse,
  RejudgePreviewResponse,
} from '@epoch-judge/shared';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { RejudgeRequestDto } from './rejudge.dto';
import { RejudgeService } from './rejudge.service';
import {
  RejudgeCandidateResponseDto,
  RejudgeExecuteResponseDto,
  RejudgePreviewResponseDto,
} from './admin-responses.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/rejudge')
export class RejudgeController {
  constructor(private readonly rejudge: RejudgeService) {}

  @Post('candidates')
  @ApiOperation({ summary: 'List rejudge candidates' })
  @ApiBody({ type: RejudgeRequestDto })
  @ApiCreatedResponse({ type: [RejudgeCandidateResponseDto] })
  listCandidates(
    @Body() body: RejudgeRequestDto,
  ): Promise<RejudgeCandidateResponse[]> {
    return this.rejudge.listCandidates(
      body.scope,
      body.ids,
      body.submissionIds,
      body.statuses,
    );
  }

  @Post('preview')
  @ApiOperation({ summary: 'Preview rejudge impact' })
  @ApiBody({ type: RejudgeRequestDto })
  @ApiCreatedResponse({ type: RejudgePreviewResponseDto })
  preview(@Body() body: RejudgeRequestDto): Promise<RejudgePreviewResponse> {
    return this.rejudge.preview(
      body.scope,
      body.ids,
      body.submissionIds,
      body.statuses,
    );
  }

  @Post()
  @ApiOperation({ summary: 'Execute rejudge', description: 'Rejudge all submissions matching the criteria. This is an async operation.' })
  @ApiBody({ type: RejudgeRequestDto })
  @ApiCreatedResponse({ type: RejudgeExecuteResponseDto })
  execute(@Body() body: RejudgeRequestDto): Promise<RejudgeExecuteResponse> {
    return this.rejudge.execute(
      body.scope,
      body.ids,
      body.submissionIds,
      body.statuses,
    );
  }
}
