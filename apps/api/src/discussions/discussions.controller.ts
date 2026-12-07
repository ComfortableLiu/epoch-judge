import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Role } from '@epoch-judge/db';
import type {
  DiscussionListResponse,
  DiscussionResponse,
  OkResponse,
  ReplyListResponse,
  ReplyResponse,
  VoteResponse,
} from '@epoch-judge/shared';
import { DiscussionsService } from './discussions.service';
import {
  CreateDiscussionDto,
  CreateReplyDto,
  VoteDto,
  ListDiscussionsDto,
} from './discussions.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { OkResponseDto } from '../common/api-responses.dto';
import { parseEntityNumber } from '../common/parse-entity-number';
import {
  DiscussionListResponseDto,
  DiscussionResponseDto,
  ReplyListResponseDto,
  ReplyResponseDto,
  VoteResponseDto,
} from './discussions-responses.dto';

@ApiTags('discussions')
@Controller('discussions')
export class DiscussionsController {
  constructor(private readonly discussions: DiscussionsService) {}

  @Post('problems/:number')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a discussion post' })
  @ApiResponse({ status: 201, type: DiscussionResponseDto })
  create(
    @Param('number') number: string,
    @Body() dto: CreateDiscussionDto,
    @Req() req: { user: { id: string } },
  ): Promise<DiscussionResponse> {
    const problemNumber = parseEntityNumber(number);
    return this.discussions.create(problemNumber, dto, req.user.id);
  }

  @Get('problems/:number')
  @ApiOperation({ summary: 'List discussions for a problem' })
  @ApiResponse({ status: 200, type: DiscussionListResponseDto })
  listByProblem(
    @Param('number') number: string,
    @Query() dto: ListDiscussionsDto,
  ): Promise<DiscussionListResponse> {
    const problemNumber = parseEntityNumber(number);
    return this.discussions.listByProblem(problemNumber, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get discussion detail' })
  @ApiResponse({ status: 200, type: DiscussionResponseDto })
  getDetail(@Param('id') id: string): Promise<DiscussionResponse> {
    return this.discussions.getDetail(id);
  }

  @Post(':id/replies')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a reply' })
  @ApiResponse({ status: 201, type: ReplyResponseDto })
  createReply(
    @Param('id') id: string,
    @Body() dto: CreateReplyDto,
    @Req() req: { user: { id: string } },
  ): Promise<ReplyResponse> {
    return this.discussions.createReply(id, dto, req.user.id);
  }

  @Get(':id/replies')
  @ApiOperation({ summary: 'List replies for a discussion' })
  @ApiResponse({ status: 200, type: ReplyListResponseDto })
  listReplies(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<ReplyListResponse> {
    return this.discussions.listReplies(id, page, limit);
  }

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Vote on a discussion or reply' })
  @ApiResponse({ status: 201, type: VoteResponseDto })
  vote(
    @Param('id') id: string,
    @Body() dto: VoteDto,
    @Req() req: { user: { id: string } },
  ): Promise<VoteResponse> {
    return this.discussions.vote(
      dto.replyId ? (dto.discussionId ?? null) : (dto.discussionId ?? id),
      dto.replyId ?? null,
      req.user.id,
    );
  }

  @Patch(':id/pin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle pin on a discussion (admin only)' })
  @ApiResponse({ status: 200, type: DiscussionResponseDto })
  pin(@Param('id') id: string): Promise<DiscussionResponse> {
    return this.discussions.pin(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a discussion (admin only)' })
  @ApiResponse({ status: 200, type: OkResponseDto })
  delete(@Param('id') id: string): Promise<OkResponse> {
    return this.discussions.delete(id);
  }
}
