import type {
  ContestVisibility,
  JudgeMode,
  Language,
  ProblemVisibility,
  Role,
  SubmissionStatus,
  TestcaseVerdict,
} from '../enums';

export type RoleValue = `${Role}`;
export type ProblemVisibilityValue = `${ProblemVisibility}`;
export type ContestVisibilityValue = `${ContestVisibility}`;
export type JudgeModeValue = `${JudgeMode}`;
export type LanguageValue = `${Language}`;
export type SubmissionStatusValue = `${SubmissionStatus}`;
export type TestcaseVerdictValue = `${TestcaseVerdict}`;

export interface OkResponse {
  ok: true;
}

export interface ApiErrorResponse {
  message: string | string[];
  messageKey?: string;
  error?: string;
  statusCode?: number;
}

export interface UserSummaryResponse {
  id: string;
  username: string;
  displayName: string | null;
}

export interface ProblemOptionResponse {
  id: string;
  number: number;
  title: string;
}
