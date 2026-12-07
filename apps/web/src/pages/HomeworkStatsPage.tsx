import { useQuery } from '@tanstack/react-query';
import { Card, Col, Descriptions, Row, Space, Statistic, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { getHomeworkStats } from '../api/homework';
import type { HomeworkStatsResponse, HomeworkStudentStatsResponse } from '@epoch-judge/shared';

type HomeworkStats = HomeworkStatsResponse;

export function HomeworkStatsPage(): ReactNode | null {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['homework', id, 'stats'],
    queryFn: (): Promise<HomeworkStatsResponse> => getHomeworkStats(id!),
    enabled: !!id,
  });

  const studentColumns: ColumnsType<HomeworkStats['students'][0]> = useMemo(
    () => [
      {
        title: t('homework.student'),
        key: 'student',
        render: (_: unknown, row: HomeworkStudentStatsResponse): string => row.displayName || row.username,
      },
      {
        title: t('homework.completed'),
        key: 'completed',
        width: 120,
        render: (_: unknown, row: HomeworkStudentStatsResponse): string => `${row.completedProblems}/${row.totalProblems}`,
      },
      {
        title: t('homework.completionRate'),
        key: 'rate',
        width: 120,
        render: (_: unknown, row: HomeworkStudentStatsResponse): ReactNode => (
          <Tag color={row.completionRate >= 80 ? 'success' : row.completionRate >= 50 ? 'warning' : 'error'}>
            {row.completionRate}%
          </Tag>
        ),
      },
    ],
    [t],
  );

  if (!data) return null;

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card title={t('homework.statsTitle', { title: data.title })} loading={isLoading}>
        <Row gutter={[24, 24]}>
          <Col span={6}>
            <Statistic title={t('homework.totalMembers')} value={data.totalMembers} />
          </Col>
          <Col span={6}>
            <Statistic title={t('homework.totalProblems')} value={data.totalProblems} />
          </Col>
          <Col span={6}>
            <Statistic title={t('homework.avgCompletion')} value={data.avgCompletionRate} suffix="%" />
          </Col>
          <Col span={6}>
            <Statistic
              title={t('homework.notSubmitted')}
              value={data.notSubmittedCount}
              valueStyle={data.notSubmittedCount > 0 ? { color: '#ff4d4f' } : undefined}
            />
          </Col>
        </Row>

        <Descriptions column={2} style={{ marginTop: 24 }}>
          <Descriptions.Item label={t('classes.colName')}>{data.className}</Descriptions.Item>
          <Descriptions.Item label={t('homework.deadline')}>{new Date(data.deadline).toLocaleString()}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title={t('homework.selectProblems')}>
        <Table
          dataSource={data.problems}
          rowKey="id"
          columns={[
            { title: 'ID', dataIndex: 'number', key: 'number', width: 80 },
            { title: t('homework.colTitle'), dataIndex: 'title', key: 'title' },
          ]}
          pagination={false}
          size="small"
        />
      </Card>

      <Card title={`${t('homework.student')} (${data.totalMembers})`}>
        <Table
          dataSource={data.students}
          rowKey="userId"
          columns={studentColumns}
          pagination={false}
          size="small"
        />
      </Card>

      {data.notSubmitted.length > 0 && (
        <Card title={`${t('homework.notSubmitted')} (${data.notSubmittedCount})`}>
          <Table
            dataSource={data.notSubmitted}
            rowKey="userId"
            columns={[
              { title: t('classes.colUsername'), dataIndex: 'username', key: 'username' },
              { title: t('classes.colDisplayName'), dataIndex: 'displayName', key: 'displayName', render: (v: string | null): string => v || '—' },
            ]}
            pagination={false}
            size="small"
          />
        </Card>
      )}
    </Space>
  );
}
