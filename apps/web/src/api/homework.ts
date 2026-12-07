import type {
  HomeworkCreateResponse,
  HomeworkListItemResponse,
  HomeworkStatsResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface CreateHomeworkRequest {
  classId: string;
  title: string;
  description?: string;
  deadline: string;
  problemIds: string[];
}

export function listHomework(
  classId?: string,
): Promise<HomeworkListItemResponse[]> {
  const query = classId ? `?classId=${encodeURIComponent(classId)}` : '';
  return api<HomeworkListItemResponse[]>(`/homework${query}`);
}

export function createHomework(
  body: CreateHomeworkRequest,
): Promise<HomeworkCreateResponse> {
  return api<HomeworkCreateResponse>('/homework', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getHomeworkStats(id: string): Promise<HomeworkStatsResponse> {
  return api<HomeworkStatsResponse>(`/homework/${id}/stats`);
}
