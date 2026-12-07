import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  AdminContestDetailResponse,
  AdminContestListItemResponse,
  ContestDetailResponse,
  ContestListItemResponse,
  ContestRegistrationListItemResponse,
  ContestRegistrationResponse,
  ContestScoreboardRowResponse,
  ContestStatus,
  ContestVisibilityValue,
  JudgeModeValue,
} from '@epoch-judge/shared';

class ContestCountsResponseDto {
  @ApiProperty({ type: Number })
  problems!: number;

  @ApiProperty({ type: Number })
  registrations!: number;

  @ApiProperty({ type: Number })
  submissions!: number;
}

export class ContestListItemResponseDto implements ContestListItemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ContestVisibilityValue;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: String })
  startAt!: string;

  @ApiProperty({ type: String })
  endAt!: string;

  @ApiProperty({ type: String, nullable: true })
  freezeAt!: string | null;

  @ApiProperty({ type: Boolean })
  requiresPassword!: boolean;

  @ApiProperty({ type: Number })
  problemCount!: number;

  @ApiProperty({ type: String, enum: ['upcoming', 'running', 'ended'] })
  status!: ContestStatus;
}

export class AdminContestListItemResponseDto implements AdminContestListItemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ContestVisibilityValue;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: String })
  startAt!: string;

  @ApiProperty({ type: String })
  endAt!: string;

  @ApiProperty({ type: String, nullable: true })
  freezeAt!: string | null;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: Boolean })
  requiresPassword!: boolean;

  @ApiProperty({ type: ContestCountsResponseDto })
  _count!: ContestCountsResponseDto;
}

class ContestProblemSummaryResponseDto {
  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;
}

class ContestProblemResponseDto {
  @ApiProperty({ type: String })
  label!: string;

  @ApiProperty({ type: ContestProblemSummaryResponseDto })
  problem!: ContestProblemSummaryResponseDto;
}

export class ContestDetailResponseDto implements ContestDetailResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ContestVisibilityValue;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: String })
  startAt!: string;

  @ApiProperty({ type: String })
  endAt!: string;

  @ApiProperty({ type: String, nullable: true })
  freezeAt!: string | null;

  @ApiProperty({ type: Boolean })
  requiresPassword!: boolean;

  @ApiProperty({ type: Boolean })
  accessGranted!: boolean;

  @ApiProperty({ nullable: true, enum: ['not_started', 'password', null] })
  accessDeniedReason!: 'not_started' | 'password' | null;

  @ApiProperty({ type: String, enum: ['upcoming', 'running', 'ended'] })
  status!: ContestStatus;

  @ApiProperty({ type: Boolean })
  canSubmit!: boolean;

  @ApiProperty({ type: Boolean })
  previewMode!: boolean;

  @ApiProperty({ type: [ContestProblemResponseDto] })
  problems!: ContestProblemResponseDto[];
}

class AdminContestProblemResponseDto {
  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: String })
  label!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;
}

export class AdminContestDetailResponseDto implements AdminContestDetailResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ContestVisibilityValue;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: String })
  startAt!: string;

  @ApiProperty({ type: String })
  endAt!: string;

  @ApiProperty({ type: String, nullable: true })
  freezeAt!: string | null;

  @ApiProperty({ type: Boolean })
  requiresPassword!: boolean;

  @ApiProperty({ type: [String] })
  problemIds!: string[];

  @ApiProperty({ type: [AdminContestProblemResponseDto] })
  problems!: AdminContestProblemResponseDto[];
}

export class ContestRegistrationResponseDto implements ContestRegistrationResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  contestId!: string;

  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: Boolean })
  passwordVerified!: boolean;

  @ApiProperty({ type: String })
  displayNameSnapshot!: string;

  @ApiProperty({ type: Boolean })
  isStarTeam!: boolean;

  @ApiProperty({ type: String })
  createdAt!: string;
}

export class ContestRegistrationListItemResponseDto implements ContestRegistrationListItemResponse {
  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String })
  displayNameSnapshot!: string;

  @ApiProperty({ type: String })
  displayName!: string;

  @ApiProperty({ type: Boolean })
  isStarTeam!: boolean;

  @ApiProperty({ type: Boolean })
  passwordVerified!: boolean;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String, nullable: true })
  currentDisplayName!: string | null;
}

export class ContestScoreboardRowResponseDto implements ContestScoreboardRowResponse {
  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  displayName!: string;

  @ApiProperty({ type: Boolean })
  isStarTeam!: boolean;

  @ApiProperty({ type: Number, nullable: true })
  rank!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  score!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  solved!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  penalty!: number | null;
}
