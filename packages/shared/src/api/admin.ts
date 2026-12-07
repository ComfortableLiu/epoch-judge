import type {
  LanguageValue,
  SubmissionStatusValue,
} from './common';

export interface JudgeNodeResponse {
  id: string;
  name: string;
  host: string | null;
  lastHeartbeat: string;
  concurrency: number;
  isOnline: boolean;
}

export interface SystemConfigResponse {
  key: string;
  value: string;
  updatedAt: string;
}

export interface RejudgeCandidateResponse {
  id: string;
  number: number;
  status: SubmissionStatusValue;
  language: LanguageValue;
  score: number | null;
  createdAt: string;
  problemId: string;
  contestId: string | null;
  problem: { number: number; title: string };
  user: { username: string; displayName: string | null };
}

export interface RejudgeSkipResponse {
  submissionId: string;
  reason: string;
}

export interface RejudgePreviewResponse {
  eligibleCount: number;
  skipped: RejudgeSkipResponse[];
  sampleIds: string[];
}

export interface RejudgeExecuteResponse {
  queued: number;
  skipped: RejudgeSkipResponse[];
}
