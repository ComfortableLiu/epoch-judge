import type {
  CreateSubmissionResponse,
  JudgeModeValue,
  LanguageValue,
  SubmissionDetailResponse,
  SubmissionListResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface CreateSubmissionRequest {
  problemId: string;
  judgeMode?: JudgeModeValue;
  language: LanguageValue;
  sourceCode: string;
  contestId?: string;
}

export function createSubmission(
  body: CreateSubmissionRequest,
): Promise<CreateSubmissionResponse> {
  return api<CreateSubmissionResponse>('/submissions', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function listSubmissions(
  page: number,
  limit: number,
): Promise<SubmissionListResponse> {
  return api<SubmissionListResponse>(`/submissions?page=${page}&limit=${limit}`);
}

export function getSubmissionDetail(
  number: string,
): Promise<SubmissionDetailResponse> {
  return api<SubmissionDetailResponse>(`/submissions/${number}`);
}
