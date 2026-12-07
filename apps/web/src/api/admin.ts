import type {
  JudgeNodeResponse,
  RejudgeCandidateResponse,
  RejudgeExecuteResponse,
  RejudgePreviewResponse,
  SystemConfigResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface RejudgeRequest {
  scope: 'problem' | 'submission' | 'contest';
  ids: string[];
  submissionIds?: string[];
  statuses?: string[];
}

export function listJudgeNodes(): Promise<JudgeNodeResponse[]> {
  return api<JudgeNodeResponse[]>('/admin/judge-nodes');
}

export function listSystemConfig(): Promise<SystemConfigResponse[]> {
  return api<SystemConfigResponse[]>('/admin/config');
}

export function setSystemConfig(body: {
  key: string;
  value: string;
}): Promise<SystemConfigResponse> {
  return api<SystemConfigResponse>('/admin/config', {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function listRejudgeCandidates(
  body: RejudgeRequest,
): Promise<RejudgeCandidateResponse[]> {
  return api<RejudgeCandidateResponse[]>('/admin/rejudge/candidates', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function previewRejudge(
  body: RejudgeRequest,
): Promise<RejudgePreviewResponse> {
  return api<RejudgePreviewResponse>('/admin/rejudge/preview', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function executeRejudge(
  body: RejudgeRequest,
): Promise<RejudgeExecuteResponse> {
  return api<RejudgeExecuteResponse>('/admin/rejudge', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
