import { ApiProperty } from '@nestjs/swagger';
import type {
  HomeworkCreateResponse,
  HomeworkListItemResponse,
  HomeworkProblemAssignmentResponse,
  HomeworkProblemResponse,
  HomeworkStatsResponse,
  HomeworkStudentStatsResponse,
} from '@epoch-judge/shared';
import { ProblemOptionResponseDto } from '../common/api-responses.dto';

export class HomeworkProblemResponseDto
  extends ProblemOptionResponseDto
  implements HomeworkProblemResponse
{
  @ApiProperty({ type: Boolean, nullable: true })
  completed!: boolean | null;
}

export class HomeworkListItemResponseDto implements HomeworkListItemResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: String })
  deadline!: string;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  className!: string;

  @ApiProperty({ type: String })
  classId!: string;

  @ApiProperty({ type: Number })
  problemCount!: number;

  @ApiProperty({ type: Number, nullable: true })
  completedProblems!: number | null;

  @ApiProperty({ type: [HomeworkProblemResponseDto] })
  problems!: HomeworkProblemResponseDto[];
}

class HomeworkProblemAssignmentResponseDto implements HomeworkProblemAssignmentResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  homeworkId!: string;

  @ApiProperty({ type: String })
  problemId!: string;

  @ApiProperty({ type: Number })
  ordinal!: number;
}

export class HomeworkCreateResponseDto implements HomeworkCreateResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  classId!: string;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  description!: string;

  @ApiProperty({ type: String })
  deadline!: string;

  @ApiProperty({ type: String })
  createdAt!: string;

  @ApiProperty({ type: String })
  updatedAt!: string;

  @ApiProperty({ type: [HomeworkProblemAssignmentResponseDto] })
  problems!: HomeworkProblemAssignmentResponseDto[];
}

class HomeworkStudentStatsResponseDto implements HomeworkStudentStatsResponse {
  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;

  @ApiProperty({ type: Number })
  completedProblems!: number;

  @ApiProperty({ type: Number })
  totalProblems!: number;

  @ApiProperty({ type: Number })
  completionRate!: number;
}

class HomeworkNotSubmittedResponseDto {
  @ApiProperty({ type: String })
  userId!: string;

  @ApiProperty({ type: String })
  username!: string;

  @ApiProperty({ type: String, nullable: true })
  displayName!: string | null;
}

export class HomeworkStatsResponseDto implements HomeworkStatsResponse {
  @ApiProperty({ type: String })
  homeworkId!: string;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  deadline!: string;

  @ApiProperty({ type: String })
  className!: string;

  @ApiProperty({ type: Number })
  totalProblems!: number;

  @ApiProperty({ type: Number })
  totalMembers!: number;

  @ApiProperty({ type: Number })
  totalSubmissions!: number;

  @ApiProperty({ type: Number })
  avgCompletionRate!: number;

  @ApiProperty({ type: Number })
  notSubmittedCount!: number;

  @ApiProperty({ type: [HomeworkNotSubmittedResponseDto] })
  notSubmitted!: HomeworkNotSubmittedResponseDto[];

  @ApiProperty({ type: [HomeworkStudentStatsResponseDto] })
  students!: HomeworkStudentStatsResponseDto[];

  @ApiProperty({ type: [ProblemOptionResponseDto] })
  problems!: ProblemOptionResponseDto[];
}
