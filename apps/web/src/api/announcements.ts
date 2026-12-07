import type {
  AdminAnnouncementResponse,
  AnnouncementListResponse,
  AnnouncementResponse,
  OkResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export interface AnnouncementWriteRequest {
  title?: string;
  content?: string;
  isPinned?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export function getActiveAnnouncements(): Promise<AnnouncementResponse[]> {
  return api<AnnouncementResponse[]>('/announcements/active');
}

export function listAdminAnnouncements(
  page: number,
  limit: number = 20,
): Promise<AnnouncementListResponse> {
  return api<AnnouncementListResponse>(
    `/admin/announcements?page=${page}&limit=${limit}`,
  );
}

export function createAnnouncement(
  body: AnnouncementWriteRequest,
): Promise<AdminAnnouncementResponse> {
  return api<AdminAnnouncementResponse>('/admin/announcements', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateAnnouncement(
  id: string,
  body: AnnouncementWriteRequest,
): Promise<AdminAnnouncementResponse> {
  return api<AdminAnnouncementResponse>(`/admin/announcements/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteAnnouncement(id: string): Promise<OkResponse> {
  return api<OkResponse>(`/admin/announcements/${id}`, { method: 'DELETE' });
}
