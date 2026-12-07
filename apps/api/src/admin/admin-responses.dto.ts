import { ApiProperty } from '@nestjs/swagger';
import type {
  JudgeNodeResponse,
  LanguageValue,
  RejudgeCandidateResponse,
  RejudgeExecuteResponse,
  RejudgePreviewResponse,
  RejudgeSkipResponse,
  SubmissionStatusValue,
  SystemConfigResponse,
} from '@epoch-judge/shared';

export class JudgeNodeResponseDto implements JudgeNodeResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  name!: string;

  @ApiProperty({ type: String, nullable: true })
  host!: string | null;

  @ApiProperty({ type: String })
  lastHeartbeat!: string;

  @ApiProperty({ type: Number })
  concurrency!: number;

  @ApiProperty({ type: Boolean })
  isOnline!: boolean;
}

export class SystemConfigResponseDto implements SystemConfigResponse {
  @ApiProperty({ type: String })
  key!: string;

  @ApiProperty({ type: String })
  value!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;
}

class RejudgeProblemResponseDto {
  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;
}

class RejudgeUserResponseDto {
  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;
}

export class RejudgeCandidateResponseDto implements RejudgeCandidateResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  status!: SubmissionStatusValue;

  @ApiProperty({ type: String })
  language!: LanguageValue;

  @ApiProperty({ type: Number, nullable: true })
  score!: number | null;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: String, nullable: true })
  contestId!: string | null;

  @ApiProperty({ type: RejudgeProblemResponseDto })
  problem!: RejudgeProblemResponseDto;

  @ApiProperty({ type: RejudgeUserResponseDto })
  user!: RejudgeUserResponseDto;
}

class RejudgeSkipResponseDto implements RejudgeSkipResponse {
  @ApiProperty({ type: String })
  submissionId!: string;

  @ApiProperty({ type: String })
  reason!: string;
}

export class RejudgePreviewResponseDto implements RejudgePreviewResponse {
  @ApiProperty({ type: Number })
  eligibleCount!: number;

  @ApiProperty({ type: [RejudgeSkipResponseDto] })
  skipped!: RejudgeSkipResponseDto[];

  @ApiProperty({ type: [String] })
  sampleIds!: string[];
}

export class RejudgeExecuteResponseDto implements RejudgeExecuteResponse {
  @ApiProperty({ type: Number })
  queued!: number;

  @ApiProperty({ type: [RejudgeSkipResponseDto] })
  skipped!: RejudgeSkipResponseDto[];
}
