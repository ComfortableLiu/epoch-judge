import type {
  CreateProblemResponse,
  OkResponse,
  ProblemDetailResponse,
  ProblemListItemResponse,
  ProblemMutationResponse,
  ProblemVisibilityValue,
  SubmitContextResponse,
  TestcaseDetailResponse,
  TestcaseSummaryResponse,
} from '@epoch-judge/shared';
import { api, getToken } from './client';

export interface ProblemWriteRequest {
  title?: string;
  statement?: string;
  visibility?: ProblemVisibilityValue;
  difficulty?: number;
  timeLimitMs?: number;
  memoryLimitKb?: number;
  tags?: string[];
}

export interface TestcaseWriteRequest {
  ordinal?: number;
  input?: string;
  output?: string;
  score?: number;
  isSample?: boolean;
}

export function listProblems(query: string = ''): Promise<ProblemListItemResponse[]> {
  return api<ProblemListItemResponse[]>(`/problems${query}`);
}

export function getProblem(
  number: string,
  contestId?: string,
): Promise<ProblemDetailResponse> {
  const query = contestId ? `?contestId=${encodeURIComponent(contestId)}` : '';
  return api<ProblemDetailResponse>(`/problems/${number}${query}`);
}

export function getSubmitContext(
  number: string,
  contestId?: string,
): Promise<SubmitContextResponse> {
  const query = contestId ? `?contestId=${encodeURIComponent(contestId)}` : '';
  return api<SubmitContextResponse>(`/problems/${number}/submit-context${query}`);
}

export function createProblem(
  body: ProblemWriteRequest,
): Promise<CreateProblemResponse> {
  return api<CreateProblemResponse>('/problems', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateProblem(
  id: string,
  body: ProblemWriteRequest,
): Promise<ProblemMutationResponse> {
  return api<ProblemMutationResponse>(`/problems/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function listTestcases(problemId: string): Promise<TestcaseSummaryResponse[]> {
  return api<TestcaseSummaryResponse[]>(`/problems/${problemId}/testcases`);
}

export function getTestcase(
  problemId: string,
  testcaseId: string,
): Promise<TestcaseDetailResponse> {
  return api<TestcaseDetailResponse>(`/problems/${problemId}/testcases/${testcaseId}`);
}

export function createTestcase(
  problemId: string,
  body: TestcaseWriteRequest,
): Promise<TestcaseSummaryResponse> {
  return api<TestcaseSummaryResponse>(`/problems/${problemId}/testcases`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateTestcase(
  problemId: string,
  testcaseId: string,
  body: TestcaseWriteRequest,
): Promise<TestcaseSummaryResponse> {
  return api<TestcaseSummaryResponse>(`/problems/${problemId}/testcases/${testcaseId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteTestcase(
  problemId: string,
  testcaseId: string,
): Promise<OkResponse> {
  return api<OkResponse>(`/problems/${problemId}/testcases/${testcaseId}`, {
    method: 'DELETE',
  });
}

export async function downloadProblemExport(
  problemId: string,
  includeTestdata: boolean,
): Promise<{ blob: Blob; filename: string }> {
  const token = getToken();
  if (!token) throw new Error('请先登录');
  const res = await fetch(
    `/api/v1/problems/${problemId}/export?testdata=${includeTestdata}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? '导出失败');
  }
  const disposition = res.headers.get('Content-Disposition');
  const match = disposition?.match(/filename="([^"]+)"/);
  return {
    blob: await res.blob(),
    filename: match?.[1] ?? 'problem.zip',
  };
}
