import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  CreateSubmissionResponse,
  JudgeModeValue,
  LanguageValue,
  SubmissionDetailResponse,
  SubmissionListItemResponse,
  SubmissionListResponse,
  SubmissionStatusValue,
  SubmissionTestcaseResultResponse,
  TestcaseVerdictValue,
} from '@epoch-judge/shared';

export class CreateSubmissionResponseDto implements CreateSubmissionResponse {
  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  status!: SubmissionStatusValue;
}

class SubmissionProblemResponseDto {
  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;
}

class SubmissionUserResponseDto {
  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;
}

export class SubmissionListItemResponseDto implements SubmissionListItemResponse {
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

  @ApiProperty({ type: SubmissionProblemResponseDto })
  problem!: SubmissionProblemResponseDto;

  @ApiProperty({ type: SubmissionUserResponseDto })
  user!: SubmissionUserResponseDto;
}

class SubmissionPaginationResponseDto {
  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  page!: number;

  @ApiProperty({ type: Number })
  limit!: number;

  @ApiProperty({ type: Number })
  totalPages!: number;
}

export class SubmissionListResponseDto implements SubmissionListResponse {
  @ApiProperty({ type: [SubmissionListItemResponseDto] })
  data!: SubmissionListItemResponseDto[];

  @ApiProperty({ type: SubmissionPaginationResponseDto })
  pagination!: SubmissionPaginationResponseDto;
}

class SubmissionTestcaseResponseDto {
  @ApiProperty({ type: Number })
  ordinal!: number;

  @ApiProperty({ type: Boolean })
  isSample!: boolean;
}

export class SubmissionTestcaseResultResponseDto implements SubmissionTestcaseResultResponse {
  @ApiProperty({ type: String })
  verdict!: TestcaseVerdictValue;

  @ApiProperty({ type: Number, nullable: true })
  score!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  timeMs!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  memoryKb!: number | null;

  @ApiProperty({ type: String, nullable: true })
  message!: string | null;

  @ApiProperty({ type: String })
  testcaseId!: string;

  @ApiProperty({ type: SubmissionTestcaseResponseDto })
  testcase!: SubmissionTestcaseResponseDto;
}

export class SubmissionDetailResponseDto implements SubmissionDetailResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  status!: SubmissionStatusValue;

  @ApiProperty({ type: Number, nullable: true })
  score!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  timeMs!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  memoryKb!: number | null;

  @ApiProperty({ type: Number })
  maxTimeMs!: number;

  @ApiProperty({ type: Number })
  maxMemoryKb!: number;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: String })
  language!: LanguageValue;

  @ApiProperty({ type: Boolean })
  isOwn!: boolean;

  @ApiProperty({ type: String, nullable: true })
  sourceCode!: string | null;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: SubmissionProblemResponseDto })
  problem!: SubmissionProblemResponseDto;

  @ApiProperty({ type: [SubmissionTestcaseResultResponseDto] })
  testcaseResults!: SubmissionTestcaseResultResponseDto[];
}
