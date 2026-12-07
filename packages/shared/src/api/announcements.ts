import type { OkResponse, UserSummaryResponse } from './common';

export interface AnnouncementResponse {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
}

export interface AdminAnnouncementResponse extends AnnouncementResponse {
  updatedAt: string;
  createdBy: UserSummaryResponse | null;
}

export interface AnnouncementListResponse {
  items: AdminAnnouncementResponse[];
  total: number;
  page: number;
  limit: number;
}

export type DeleteAnnouncementResponse = OkResponse;
