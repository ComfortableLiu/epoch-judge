import type {
  DiscussionListResponse,
  DiscussionResponse,
  DiscussionTypeValue,
  ReplyListResponse,
  ReplyResponse,
  VoteResponse,
} from '@epoch-judge/shared';
import { api } from './client';

export function listDiscussions(
  problemNumber: number,
  page: number,
  sort: 'latest' | 'popular',
): Promise<DiscussionListResponse> {
  return api<DiscussionListResponse>(
    `/discussions/problems/${problemNumber}?page=${page}&sort=${sort}`,
  );
}

export function createDiscussion(
  problemNumber: number,
  body: { type: DiscussionTypeValue; title: string; content: string },
): Promise<DiscussionResponse> {
  return api<DiscussionResponse>(`/discussions/problems/${problemNumber}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function listReplies(
  discussionId: string,
  page: number,
): Promise<ReplyListResponse> {
  return api<ReplyListResponse>(`/discussions/${discussionId}/replies?page=${page}`);
}

export function createReply(
  discussionId: string,
  content: string,
): Promise<ReplyResponse> {
  return api<ReplyResponse>(`/discussions/${discussionId}/replies`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export function voteReply(
  discussionId: string,
  replyId: string,
): Promise<VoteResponse> {
  return api<VoteResponse>(`/discussions/${discussionId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ replyId }),
  });
}
