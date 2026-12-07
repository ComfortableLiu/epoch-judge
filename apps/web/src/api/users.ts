import type {
  AdminUserResponse,
  JudgeModeValue,
  LanguageValue,
  OkResponse,
  ResetPasswordResponse,
  RoleValue,
  SolvedProblemsPageResponse,
  UserProfileResponse,
  UserStatsResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface UpdateProfileRequest {
  displayName?: string;
  email?: string;
  preferredLanguage?: LanguageValue;
  preferredJudgeMode?: JudgeModeValue;
}

export interface AdminUserWriteRequest {
  username?: string;
  password?: string;
  email?: string;
  displayName?: string;
  role?: RoleValue;
}

export function getProfile(): Promise<UserProfileResponse> {
  return api<UserProfileResponse>('/users/me');
}

export function updateProfile(
  body: UpdateProfileRequest,
): Promise<UserProfileResponse> {
  return api<UserProfileResponse>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function changePassword(body: {
  currentPassword: string;
  newPassword: string;
}): Promise<OkResponse> {
  return api<OkResponse>('/users/me/password', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function getUserStats(): Promise<UserStatsResponse> {
  return api<UserStatsResponse>('/users/me/stats');
}

export function getSolvedProblems(
  page: number,
  pageSize: number,
): Promise<SolvedProblemsPageResponse> {
  return api<SolvedProblemsPageResponse>(
    `/users/me/stats/solved-problems?page=${page}&pageSize=${pageSize}`,
  );
}

export function listUsers(): Promise<AdminUserResponse[]> {
  return api<AdminUserResponse[]>('/users');
}

export function createUser(
  body: AdminUserWriteRequest,
): Promise<AdminUserResponse> {
  return api<AdminUserResponse>('/users', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateUser(
  id: string,
  body: AdminUserWriteRequest,
): Promise<AdminUserResponse> {
  return api<AdminUserResponse>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function resetUserPassword(id: string): Promise<ResetPasswordResponse> {
  return api<ResetPasswordResponse>(`/users/${id}/reset-password`, {
    method: 'POST',
  });
}

export function deleteUser(id: string): Promise<OkResponse> {
  return api<OkResponse>(`/users/${id}`, { method: 'DELETE' });
}
