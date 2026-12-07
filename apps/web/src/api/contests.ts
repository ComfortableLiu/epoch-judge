import type {
  AdminContestDetailResponse,
  AdminContestListItemResponse,
  ContestDetailResponse,
  ContestListItemResponse,
  ContestRegistrationListItemResponse,
  ContestRegistrationResponse,
  ContestScoreboardRowResponse,
  ContestVisibilityValue,
  JudgeModeValue,
  OkResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface ContestWriteRequest {
  title?: string;
  description?: string;
  visibility?: ContestVisibilityValue;
  judgeMode?: JudgeModeValue;
  startAt?: string;
  endAt?: string;
  freezeAt?: string | null;
  accessPassword?: string | null;
  problemIds?: string[];
}

export function listContests(): Promise<ContestListItemResponse[]> {
  return api<ContestListItemResponse[]>('/contests');
}

export function getContestDetail(
  number: string,
): Promise<ContestDetailResponse> {
  return api<ContestDetailResponse>(`/contests/${number}`);
}

export function getContestScoreboard(
  number: string,
): Promise<ContestScoreboardRowResponse[]> {
  return api<ContestScoreboardRowResponse[]>(`/contests/${number}/scoreboard`);
}

export function verifyContestPassword(
  number: string,
  password: string,
): Promise<OkResponse> {
  return api<OkResponse>(`/contests/${number}/verify-password`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function listAdminContests(): Promise<AdminContestListItemResponse[]> {
  return api<AdminContestListItemResponse[]>('/admin/contests');
}

export function getAdminContest(id: string): Promise<AdminContestDetailResponse> {
  return api<AdminContestDetailResponse>(`/admin/contests/${id}`);
}

export function createContest(
  body: ContestWriteRequest,
): Promise<AdminContestDetailResponse> {
  return api<AdminContestDetailResponse>('/admin/contests', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateContest(
  id: string,
  body: ContestWriteRequest,
): Promise<AdminContestDetailResponse> {
  return api<AdminContestDetailResponse>(`/admin/contests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteContest(id: string): Promise<OkResponse> {
  return api<OkResponse>(`/admin/contests/${id}`, { method: 'DELETE' });
}

export function listContestRegistrations(
  contestId: string,
): Promise<ContestRegistrationListItemResponse[]> {
  return api<ContestRegistrationListItemResponse[]>(
    `/admin/contests/${contestId}/registrations`,
  );
}

export function addContestRegistration(
  contestId: string,
  userId: string,
): Promise<ContestRegistrationResponse> {
  return api<ContestRegistrationResponse>(`/admin/contests/${contestId}/registrations`, {
    method: 'POST',
    body: JSON.stringify({ userId, isStarTeam: false }),
  });
}

export function updateContestRegistration(
  contestId: string,
  userId: string,
  isStarTeam: boolean,
): Promise<ContestRegistrationResponse> {
  return api<ContestRegistrationResponse>(
    `/admin/contests/${contestId}/registrations/${userId}`,
    { method: 'PATCH', body: JSON.stringify({ isStarTeam }) },
  );
}
