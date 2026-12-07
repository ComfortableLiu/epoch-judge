import { useQuery } from '@tanstack/react-query';
import { Card, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { listContests } from '../api/contests';
import type { ContestListItemResponse, ContestStatus } from '@epoch-judge/shared';
import { formatEntityId } from '../lib/format-entity-id';
import { formatContestTitle } from '../lib/format-contest-title';
import { ContestListSkeleton } from '../components/skeleton';

type ContestRow = ContestListItemResponse;

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString();
}

function statusTag(status: ContestStatus, t: (key: string) => string): ReactNode {
  if (status === 'running') {
    return <Tag color="success">{t('contests.statusRunning')}</Tag>;
  }
  if (status === 'upcoming') {
    return <Tag color="processing">{t('contests.statusUpcoming')}</Tag>;
  }
  return <Tag>{t('contests.statusEnded')}</Tag>;
}

export function ContestsPage(): ReactNode {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['contests'],
    queryFn: listContests,
  });

  const columns: ColumnsType<ContestRow> = useMemo(
    () => [
      {
        title: t('contests.colId'),
        dataIndex: 'number',
        key: 'number',
        width: 72,
        render: (n: number): ReactNode => (
          <Link to={`/contests/${n}`}>{formatEntityId(n)}</Link>
        ),
      },
      {
        title: t('contests.colTitle'),
        key: 'title',
        render: (_: unknown, row: ContestRow): ReactNode => (
          <Link to={`/contests/${row.number}`}>
            {formatContestTitle(row.title, row.requiresPassword)}
          </Link>
        ),
      },
      {
        title: t('contests.colStatus'),
        dataIndex: 'status',
        key: 'status',
        width: 96,
        render: (status: ContestStatus): ReactNode => statusTag(status, t),
      },
      {
        title: t('contests.colJudgeMode'),
        dataIndex: 'judgeMode',
        key: 'judgeMode',
        width: 88,
        render: (mode: string): ReactNode => <Tag>{mode}</Tag>,
      },
      {
        title: t('contests.colStart'),
        dataIndex: 'startAt',
        key: 'startAt',
        width: 168,
        render: (v: string): ReactNode => (
          <span style={{ fontSize: 12 }}>{formatDateTime(v)}</span>
        ),
      },
      {
        title: t('contests.colEnd'),
        dataIndex: 'endAt',
        key: 'endAt',
        width: 168,
        render: (v: string): ReactNode => (
          <span style={{ fontSize: 12 }}>{formatDateTime(v)}</span>
        ),
      },
      {
        title: t('contests.colProblems'),
        dataIndex: 'problemCount',
        key: 'problemCount',
        width: 72,
        align: 'center',
      },
      {
        title: t('contests.colAccess'),
        key: 'access',
        width: 88,
        render: (_: unknown, row: ContestRow): ReactNode =>
          row.requiresPassword ? (
            <Tag color="warning">{t('contests.passwordRequired')}</Tag>
          ) : (
            <Tag>{t('contests.openAccess')}</Tag>
          ),
      },
    ],
    [t],
  );

  if (isLoading && !data) {
    return <ContestListSkeleton />;
  }

  return (
    <Card title={t('contests.title')}>
      <Table<ContestRow>
        rowKey="id"
        dataSource={data ?? []}
        columns={columns}
        pagination={{ pageSize: 20, showSizeChanger: true }}
        scroll={{ x: 960 }}
      />
    </Card>
  );
}
