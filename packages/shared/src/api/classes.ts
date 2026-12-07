import type { OkResponse } from './common';

export interface ClassResponse {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  invitationCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassSummaryResponse extends ClassResponse {
  memberCount: number;
  homeworkCount: number;
}

export interface MyClassesResponse {
  taught: ClassSummaryResponse[];
  joined: ClassSummaryResponse[];
}

export interface JoinClassResponse {
  classId: string;
  name: string;
}

export interface ClassMemberResponse {
  userId: string;
  username: string;
  displayName: string | null;
  joinedAt: string;
}

export type RemoveClassMemberResponse = OkResponse;
