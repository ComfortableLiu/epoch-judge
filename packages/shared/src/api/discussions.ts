import type { OkResponse, UserSummaryResponse } from './common';

export type DiscussionTypeValue = 'QUESTION' | 'SOLUTION';

export interface DiscussionResponse {
  id: string;
  problemId: string;
  userId: string;
  type: DiscussionTypeValue;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  user: UserSummaryResponse;
  replyCount: number;
  voteCount: number;
}

export interface DiscussionListResponse {
  items: DiscussionResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface ReplyResponse {
  id: string;
  discussionId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: UserSummaryResponse;
  voteCount: number;
}

export interface ReplyListResponse {
  items: ReplyResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface VoteResponse {
  voted: boolean;
}

export type DeleteDiscussionResponse = OkResponse;
