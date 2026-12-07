import type { RecommendedProblemResponse } from '@epoch-judge/shared';
import { api } from './client';

export function getRecommendations(
  limit: number,
): Promise<RecommendedProblemResponse[]> {
  return api<RecommendedProblemResponse[]>(`/recommendations?limit=${limit}`);
}
