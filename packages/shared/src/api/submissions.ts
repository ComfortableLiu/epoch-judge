import type {
  JudgeModeValue,
  LanguageValue,
  SubmissionStatusValue,
  TestcaseVerdictValue,
} from './common';

export interface CreateSubmissionResponse {
  number: number;
  status: SubmissionStatusValue;
}

export interface SubmissionListItemResponse {
  id: string;
  number: number;
  status: SubmissionStatusValue;
  language: LanguageValue;
  score: number | null;
  createdAt: string;
  problem: { number: number; title: string };
  user: { username: string; displayName: string | null };
}

export interface SubmissionListResponse {
  data: SubmissionListItemResponse[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SubmissionTestcaseResultResponse {
  verdict: TestcaseVerdictValue;
  score: number | null;
  timeMs: number | null;
  memoryKb: number | null;
  message: string | null;
  testcaseId: string;
  testcase: { ordinal: number; isSample: boolean };
}

export interface SubmissionDetailResponse {
  id: string;
  number: number;
  status: SubmissionStatusValue;
  score: number | null;
  timeMs: number | null;
  memoryKb: number | null;
  maxTimeMs: number;
  maxMemoryKb: number;
  judgeMode: JudgeModeValue;
  language: LanguageValue;
  isOwn: boolean;
  sourceCode: string | null;
  createdAt: string;
  problem: { number: number; title: string };
  testcaseResults: SubmissionTestcaseResultResponse[];
}

interface SubmissionStreamEventBase {
  submissionId: string;
}

export interface SubmissionStatusStreamEvent extends SubmissionStreamEventBase {
  type: 'status';
  status: SubmissionStatusValue;
}

export interface SubmissionTestcaseStreamEvent extends SubmissionStreamEventBase {
  type: 'testcase';
  testcaseId: string;
  verdict: TestcaseVerdictValue;
  score: number | null;
  timeMs: number | null;
  memoryKb: number | null;
}

export interface SubmissionDoneStreamEvent extends SubmissionStreamEventBase {
  type: 'done';
  status: SubmissionStatusValue;
  score: number;
}

export type SubmissionStreamEvent =
  | SubmissionStatusStreamEvent
  | SubmissionTestcaseStreamEvent
  | SubmissionDoneStreamEvent;
