import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  AdminUserResponse,
  JudgeModeValue,
  LanguageValue,
  ResetPasswordResponse,
  RoleValue,
  UserImportResponse,
  UserImportRowResponse,
  UserProfileResponse,
} from '@epoch-judge/shared';
import { OkResponseDto } from '../common/api-responses.dto';

export class UserProfileResponseDto implements UserProfileResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  email!: string | null;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;

  @ApiProperty({ type: String, enum: ['USER', 'ADMIN', 'PROBLEM_EDITOR'] })
  role!: RoleValue;

  @ApiProperty({ nullable: true })
  preferredLanguage!: LanguageValue | null;

  @ApiProperty({ nullable: true })
  preferredJudgeMode!: JudgeModeValue | null;

  @ApiProperty({ type: String })
  createdAt!: string;
}

export class AdminUserResponseDto implements AdminUserResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  email!: string | null;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;

  @ApiProperty({ type: String, enum: ['USER', 'ADMIN', 'PROBLEM_EDITOR'] })
  role!: RoleValue;

  @ApiProperty({ type: String })
  createdAt!: string;
}

export class ResetPasswordResponseDto
  extends OkResponseDto
  implements ResetPasswordResponse
{
  @ApiProperty({ type: String })
  username!: string;
}

export class UserImportRowResponseDto implements UserImportRowResponse {
  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: Boolean })
  ok!: boolean;

  @ApiProperty({ type: String, nullable: true })
  error!: string | null;
}

export class UserImportResponseDto implements UserImportResponse {
  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  success!: number;

  @ApiProperty({ type: Number })
  failed!: number;

  @ApiProperty({ type: [UserImportRowResponseDto] })
  rows!: UserImportRowResponseDto[];
}
