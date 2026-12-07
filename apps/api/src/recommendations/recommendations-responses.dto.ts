import { ApiProperty } from '@nestjs/swagger';
import type { RecommendedProblemResponse } from '@epoch-judge/shared';

export class RecommendedProblemResponseDto implements RecommendedProblemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: Number })
  difficulty!: number;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ type: String })
  reason!: string;
}
