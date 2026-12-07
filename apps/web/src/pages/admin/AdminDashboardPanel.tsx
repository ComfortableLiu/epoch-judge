import { useQuery } from '@tanstack/react-query';
import { Spin } from 'antd';
import type { ReactNode } from 'react';
import { getPlatformStats } from '../../api/stats';
import type { PlatformStatsResponse } from '@epoch-judge/shared';
import { MetricCards } from './dashboard/MetricCards';
import { SubmissionTrendChart } from './dashboard/SubmissionTrendChart';
import { PopularProblemsTable } from './dashboard/PopularProblemsTable';
import { LanguagePieChart } from './dashboard/LanguagePieChart';

export type PlatformStats = PlatformStatsResponse;

export function AdminDashboardPanel(): ReactNode | null {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getPlatformStats,
    refetchInterval: 60_000, // refresh every minute
  });

  if (isLoading) {
    return <Spin style={{ display: 'block', margin: '80px auto' }} />;
  }

  if (!data) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <MetricCards stats={data} />
      <SubmissionTrendChart data={data.submissionTrend} />
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 500px' }}>
          <PopularProblemsTable data={data.popularProblems} />
        </div>
        <div style={{ flex: '1 1 360px' }}>
          <LanguagePieChart data={data.languageDistribution} />
        </div>
      </div>
    </div>
  );
}
