import { ApiProperty } from '@nestjs/swagger';
import type { HealthChecksResponse, HealthResponse } from '@epoch-judge/shared';

class HealthChecksResponseDto implements HealthChecksResponse {
  @ApiProperty({ type: String, enum: ['up', 'down'] })
  database!: 'up' | 'down';

  @ApiProperty({ type: String, enum: ['up', 'down'] })
  redis!: 'up' | 'down';
}

export class HealthResponseDto implements HealthResponse {
  @ApiProperty({ type: String, enum: ['ok', 'degraded'] })
  status!: 'ok' | 'degraded';

  @ApiProperty({ type: HealthChecksResponseDto })
  checks!: HealthChecksResponseDto;

  @ApiProperty({ type: String, example: 'epoch-judge-api' })
  service!: 'epoch-judge-api';
}
