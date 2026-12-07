import { ApiProperty } from '@nestjs/swagger';
import type { AuthResponse, AuthUserResponse, RoleValue } from '@epoch-judge/shared';

export class AuthUserResponseDto implements AuthUserResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, enum: ['USER', 'ADMIN', 'PROBLEM_EDITOR'] })
  role!: RoleValue;
}

export class AuthResponseDto implements AuthResponse {
  @ApiProperty({ type: String })
  accessToken!: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user!: AuthUserResponseDto;
}
