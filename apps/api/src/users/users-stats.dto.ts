import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubmissionStatus } from '@epoch-judge/db';
import type {
  SolvedProblemResponse,
  SolvedProblemsPageResponse,
  UserContestStatsResponse,
  UserStatsResponse,
  UserStatsSummaryResponse,
} from '@epoch-judge/shared';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class SolvedProblemsQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;
}

export class UserStatsSummaryDto implements UserStatsSummaryResponse {
  @ApiProperty({ type: Number })
  totalSubmissions!: number;

  @ApiProperty({ type: Number, description: 'Distinct problems with at least one AC' })
  solvedCount!: number;

  @ApiProperty({ type: Number, description: 'Distinct problems with at least one terminal submission' })
  attemptedCount!: number;

  @ApiProperty({ type: Number, description: 'solvedCount / attemptedCount × 100, 0 if no attempts' })
  passRatePercent!: number;
}

export class UserContestStatsItemDto implements UserContestStatsResponse {
  @ApiProperty({ type: String })
  contestId!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  startAt!: string;

  @ApiProperty({ type: String })
  endAt!: string;

  @ApiProperty({ type: String, enum: ['upcoming', 'running', 'ended'] })
  status!: 'upcoming' | 'running' | 'ended';

  @ApiProperty({ type: Number })
  submissionCount!: number;

  @ApiProperty({ type: Number })
  acceptedProblemCount!: number;
}

export class UserStatsResponseDto implements UserStatsResponse {
  @ApiProperty({ type: UserStatsSummaryDto })
  summary!: UserStatsSummaryDto;

  @ApiProperty({
    description: 'Terminal submission counts by status',
    example: { ACCEPTED: 5, WRONG_ANSWER: 10 },
  })
  verdictBreakdown!: Partial<Record<SubmissionStatus, number>>;

  @ApiProperty({ type: [UserContestStatsItemDto] })
  contests!: UserContestStatsItemDto[];
}

export class SolvedProblemItemDto implements SolvedProblemResponse {
  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  firstAcceptedAt!: string;

  @ApiProperty({ type: Number, nullable: true, description: 'Contest number if AC was in a contest' })
  contestNumber!: number | null;
}

export class SolvedProblemsPageDto implements SolvedProblemsPageResponse {
  @ApiProperty({ type: [SolvedProblemItemDto] })
  items!: SolvedProblemItemDto[];

  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  page!: number;

  @ApiProperty({ type: Number })
  pageSize!: number;
}
