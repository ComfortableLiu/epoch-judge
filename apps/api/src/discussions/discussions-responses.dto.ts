import { ApiProperty } from '@nestjs/swagger';
import type {
  DiscussionListResponse,
  DiscussionResponse,
  DiscussionTypeValue,
  ReplyListResponse,
  ReplyResponse,
  VoteResponse,
} from '@epoch-judge/shared';
import { UserSummaryResponseDto } from '../common/api-responses.dto';

export class DiscussionResponseDto implements DiscussionResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String, enum: ['QUESTION', 'SOLUTION'] })
  type!: DiscussionTypeValue;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  content!: string;

  @ApiProperty({ type: Boolean })
  isPinned!: boolean;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;

  @ApiProperty({ type: UserSummaryResponseDto })
  user!: UserSummaryResponseDto;

  @ApiProperty({ type: Number })
  replyCount!: number;

  @ApiProperty({ type: Number })
  voteCount!: number;
}

export class DiscussionListResponseDto implements DiscussionListResponse {
  @ApiProperty({ type: [DiscussionResponseDto] })
  items!: DiscussionResponseDto[];

  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  page!: number;

  @ApiProperty({ type: Number })
  limit!: number;
}

export class ReplyResponseDto implements ReplyResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  discussionId!: string;

  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  content!: string;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;

  @ApiProperty({ type: UserSummaryResponseDto })
  user!: UserSummaryResponseDto;

  @ApiProperty({ type: Number })
  voteCount!: number;
}

export class ReplyListResponseDto implements ReplyListResponse {
  @ApiProperty({ type: [ReplyResponseDto] })
  items!: ReplyResponseDto[];

  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  page!: number;

  @ApiProperty({ type: Number })
  limit!: number;
}

export class VoteResponseDto implements VoteResponse {
  @ApiProperty({ type: Boolean })
  voted!: boolean;
}
