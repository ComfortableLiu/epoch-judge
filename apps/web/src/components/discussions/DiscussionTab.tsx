import { useState, type ReactNode } from 'react';
import { Button, Space, Select, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { listDiscussions } from '../../api/discussions';
import type { DiscussionListResponse, DiscussionResponse } from '@epoch-judge/shared';
import { PostForm } from './PostForm';
import { PostList } from './PostList';
import { useAuth } from '../../hooks/useAuth';

type Props = {
  problemNumber: number;
};

type Discussion = DiscussionResponse;
type DiscussionsResponse = DiscussionListResponse;

export function DiscussionTab({ problemNumber }: Props): ReactNode {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');

  const { data, isLoading, refetch } = useQuery<DiscussionsResponse>({
    queryKey: ['discussions', problemNumber, page, sort],
    queryFn: (): Promise<DiscussionListResponse> =>
      listDiscussions(problemNumber, page, sort),
  });

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Select
            value={sort}
            onChange={(v: 'latest' | 'popular'): void => {
              setSort(v);
              setPage(1);
            }}
            options={[
              { label: t('discussions.sortLatest'), value: 'latest' },
              { label: t('discussions.sortPopular'), value: 'popular' },
            ]}
            style={{ width: 120 }}
          />
        </Space>
        {user && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={(): void => setShowForm(!showForm)}
          >
            {t('discussions.newPost')}
          </Button>
        )}
      </div>

      {showForm && (
        <div style={{ marginBottom: 16 }}>
          <PostForm
            problemNumber={problemNumber}
            onSuccess={(): void => {
              setShowForm(false);
              refetch();
            }}
            onCancel={(): void => setShowForm(false)}
          />
        </div>
      )}

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin />
        </div>
      ) : (
        <PostList
          discussions={data?.items ?? []}
          total={data?.total ?? 0}
          page={page}
          limit={data?.limit ?? 20}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
