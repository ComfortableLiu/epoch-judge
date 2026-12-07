import { ApiProperty } from '@nestjs/swagger';
import type {
  ClassMemberResponse,
  ClassResponse,
  ClassSummaryResponse,
  JoinClassResponse,
  MyClassesResponse,
} from '@epoch-judge/shared';

export class ClassResponseDto implements ClassResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  name!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: String })
  teacherId!: string;

  @ApiProperty({ type: String })
  invitationCode!: string;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;
}

export class ClassSummaryResponseDto
  extends ClassResponseDto
  implements ClassSummaryResponse
{
  @ApiProperty({ type: Number })
  memberCount!: number;

  @ApiProperty({ type: Number })
  homeworkCount!: number;
}

export class MyClassesResponseDto implements MyClassesResponse {
  @ApiProperty({ type: [ClassSummaryResponseDto] })
  taught!: ClassSummaryResponseDto[];

  @ApiProperty({ type: [ClassSummaryResponseDto] })
  joined!: ClassSummaryResponseDto[];
}

export class JoinClassResponseDto implements JoinClassResponse {
  @ApiProperty({ type: String })
  classId!: string;

  @ApiProperty({ type: String })
  name!: string;
}

export class ClassMemberResponseDto implements ClassMemberResponse {
  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;

  @ApiProperty({ type: String })
  joinedAt!: string;
}
