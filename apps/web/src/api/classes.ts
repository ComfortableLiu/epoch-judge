import type {
  ClassMemberResponse,
  ClassResponse,
  JoinClassResponse,
  MyClassesResponse,
  OkResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export function getMyClasses(): Promise<MyClassesResponse> {
  return api<MyClassesResponse>('/classes/my');
}

export function createClass(body: {
  name: string;
  description?: string;
}): Promise<ClassResponse> {
  return api<ClassResponse>('/classes', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function joinClass(invitationCode: string): Promise<JoinClassResponse> {
  return api<JoinClassResponse>('/classes/join', {
    method: 'POST',
    body: JSON.stringify({ invitationCode }),
  });
}

export function listClassMembers(
  classId: string,
): Promise<ClassMemberResponse[]> {
  return api<ClassMemberResponse[]>(`/classes/${classId}/members`);
}

export function removeClassMember(
  classId: string,
  userId: string,
): Promise<OkResponse> {
  return api<OkResponse>(`/classes/${classId}/members/${userId}`, {
    method: 'DELETE',
  });
}
