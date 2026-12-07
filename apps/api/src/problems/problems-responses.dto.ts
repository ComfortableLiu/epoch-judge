import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  CreateProblemResponse,
  JudgeModeValue,
  LanguageValue,
  ProblemDetailResponse,
  ProblemListItemResponse,
  ProblemMutationResponse,
  ProblemPassStatus,
  ProblemTestcaseResponse,
  ProblemVisibilityValue,
  SubmitContextResponse,
  TestcaseDetailResponse,
  TestcaseSummaryResponse,
} from '@epoch-judge/shared';

export class ProblemTestcaseResponseDto implements ProblemTestcaseResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  ordinal!: number;

  @ApiProperty({ type: Boolean })
  isSample!: boolean;

  @ApiProperty({ type: Number })
  score!: number;
}

export class ProblemListItemResponseDto implements ProblemListItemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: Number })
  difficulty!: number;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ProblemVisibilityValue;

  @ApiProperty({ type: String, nullable: true })
  createdById!: string | null;

  @ApiProperty({ type: Number })
  timeLimitMs!: number;

  @ApiProperty({ type: Number })
  memoryLimitKb!: number;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;

  @ApiProperty({ type: String, nullable: true, enum: ['PASSED', 'FAILED', 'NONE', null] })
  passStatus!: ProblemPassStatus;
}

export class ProblemDetailResponseDto implements ProblemDetailResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  statement!: string;

  @ApiProperty({ type: Number })
  difficulty!: number;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ProblemVisibilityValue;

  @ApiProperty({ type: Number })
  timeLimitMs!: number;

  @ApiProperty({ type: Number })
  memoryLimitKb!: number;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ type: [ProblemTestcaseResponseDto] })
  testcases!: ProblemTestcaseResponseDto[];
}

export class CreateProblemResponseDto implements CreateProblemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: [String] })
  tags!: string[];
}

export class ProblemMutationResponseDto implements ProblemMutationResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  statement!: string;

  @ApiProperty({ type: Number })
  difficulty!: number;

  @ApiProperty({ type: String, enum: ['PUBLIC', 'PRIVATE'] })
  visibility!: ProblemVisibilityValue;

  @ApiProperty({ type: Number })
  timeLimitMs!: number;

  @ApiProperty({ type: Number })
  memoryLimitKb!: number;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ type: String, nullable: true })
  createdById!: string | null;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;
}

class SubmitContestResponseDto {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;
}

export class SubmitContextResponseDto implements SubmitContextResponse {
  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String, enum: ['OI', 'ACM'] })
  judgeMode!: JudgeModeValue;

  @ApiProperty({ type: Boolean })
  judgeModeLocked!: boolean;

  @ApiProperty({ type: String })
  language!: LanguageValue;

  @ApiProperty({ type: SubmitContestResponseDto, nullable: true })
  contest!: SubmitContestResponseDto | null;
}

export class TestcaseSummaryResponseDto
  extends ProblemTestcaseResponseDto
  implements TestcaseSummaryResponse
{
  @ApiProperty({ type: Number })
  inputSize!: number;

  @ApiProperty({ type: Number })
  outputSize!: number;
}

export class TestcaseDetailResponseDto
  extends ProblemTestcaseResponseDto
  implements TestcaseDetailResponse
{
  @ApiProperty({ type: String })
  input!: string;

  @ApiProperty({ type: String })
  output!: string;
}
