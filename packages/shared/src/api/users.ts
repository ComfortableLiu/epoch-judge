import type {
  JudgeModeValue,
  LanguageValue,
  OkResponse,
  RoleValue,
  SubmissionStatusValue,
} from './common';
import type { ContestStatus } from './contests';

export interface UserProfileResponse {
  id: string;
  username: string;
  email: string | null;
  displayName: string | null;
  role: RoleValue;
  preferredLanguage: LanguageValue | null;
  preferredJudgeMode: JudgeModeValue | null;
  createdAt: string;
}

export interface AdminUserResponse {
  id: string;
  username: string;
  email: string | null;
  displayName: string | null;
  role: RoleValue;
  createdAt: string;
}

export interface ResetPasswordResponse extends OkResponse {
  username: string;
}

export interface UserImportRowResponse {
  username: string;
  ok: boolean;
  error: string | null;
}

export interface UserImportResponse {
  total: number;
  success: number;
  failed: number;
  rows: UserImportRowResponse[];
}

export interface UserStatsSummaryResponse {
  totalSubmissions: number;
  solvedCount: number;
  attemptedCount: number;
  passRatePercent: number;
}

export interface UserContestStatsResponse {
  contestId: string;
  number: number;
  title: string;
  startAt: string;
  endAt: string;
  status: ContestStatus;
  submissionCount: number;
  acceptedProblemCount: number;
}

export interface UserStatsResponse {
  summary: UserStatsSummaryResponse;
  verdictBreakdown: Partial<Record<SubmissionStatusValue, number>>;
  contests: UserContestStatsResponse[];
}

export interface SolvedProblemResponse {
  problemId: string;
  number: number;
  title: string;
  firstAcceptedAt: string;
  contestNumber: number | null;
}

export interface SolvedProblemsPageResponse {
  items: SolvedProblemResponse[];
  total: number;
  page: number;
  pageSize: number;
}
