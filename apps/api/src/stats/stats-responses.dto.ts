import { ApiProperty } from '@nestjs/swagger';
import type { PlatformStatsResponse } from '@epoch-judge/shared';

class SubmissionTrendResponseDto {
  @ApiProperty({ type: String })
  date!: string;

  @ApiProperty({ type: Number })
  count!: number;
}

class PopularProblemResponseDto {
  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: Number })
  submissionCount!: number;
}

class LanguageDistributionResponseDto {
  @ApiProperty({ type: String })
  language!: string;

  @ApiProperty({ type: Number })
  count!: number;
}

export class PlatformStatsResponseDto implements PlatformStatsResponse {
  @ApiProperty({ type: Number })
  dau!: number;

  @ApiProperty({ type: Number })
  totalSubmissions!: number;

  @ApiProperty({ type: Number })
  todaySubmissions!: number;

  @ApiProperty({ type: Number })
  avgJudgeLatencyMs!: number;

  @ApiProperty({ type: Number })
  onlineJudgeNodes!: number;

  @ApiProperty({ type: [SubmissionTrendResponseDto] })
  submissionTrend!: SubmissionTrendResponseDto[];

  @ApiProperty({ type: [PopularProblemResponseDto] })
  popularProblems!: PopularProblemResponseDto[];

  @ApiProperty({ type: [LanguageDistributionResponseDto] })
  languageDistribution!: LanguageDistributionResponseDto[];

  @ApiProperty({ type: String })
  updatedAt!: string;
}
