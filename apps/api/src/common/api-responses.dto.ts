import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  OkResponse,
  ProblemOptionResponse,
  UserSummaryResponse,
} from '@epoch-judge/shared';

export class OkResponseDto implements OkResponse {
  @ApiProperty({ type: Boolean, example: true })
  ok!: true;
}

export class UserSummaryResponseDto implements UserSummaryResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;
}

export class ProblemOptionResponseDto implements ProblemOptionResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: Number })
  number!: number;

  @ApiProperty({ type: String })
  title!: string;
}
