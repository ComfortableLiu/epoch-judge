import type { PlatformStatsResponse } from '@epoch-judge/shared';
import { api } from './client';

export function getPlatformStats(): Promise<PlatformStatsResponse> {
  return api<PlatformStatsResponse>('/stats');
}
