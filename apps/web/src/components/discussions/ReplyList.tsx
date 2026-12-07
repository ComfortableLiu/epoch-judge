import { useState, type ReactNode } from 'react';
import { Avatar, Button, Form, Input, List, Space, message } from 'antd';
import { LikeOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createReply, listReplies, voteReply } from '../../api/discussions';
import type { ReplyListResponse, ReplyResponse, VoteResponse } from '@epoch-judge/shared';
import { MarkdownContent } from '../MarkdownContent';
import { useAuth } from '../../hooks/useAuth';

type Reply = ReplyResponse;

type Props = {
  discussionId: string;
};

export function ReplyList({ discussionId }: Props): ReactNode {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<ReplyListResponse>({
    queryKey: ['replies', discussionId, page],
    queryFn: (): Promise<ReplyListResponse> =>
      listReplies(discussionId, page),
  });

  const replyMutation = useMutation({
    mutationFn: (content: string): Promise<ReplyResponse> =>
      createReply(discussionId, content),
    onSuccess: (): void => {
      message.success(t('discussions.replySuccess'));
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['replies', discussionId] });
    },
  });

  const voteMutation = useMutation({
    mutationFn: (replyId: string): Promise<VoteResponse> =>
      voteReply(discussionId, replyId),
    onSuccess: (): void => {
      queryClient.invalidateQueries({ queryKey: ['replies', discussionId] });
    },
  });

  return (
    <div>
      <List
        loading={isLoading}
        dataSource={data?.items}
        renderItem={(item: ReplyResponse): ReactNode => (
          <List.Item
            key={item.id}
            actions={[
              user ? (
                <Button
                  type="text"
                  icon={<LikeOutlined />}
                  onClick={(): void => voteMutation.mutate(item.id)}
                >
                  {item.voteCount}
                </Button>
              ) : (
                <Space>
                  <LikeOutlined />
                  <span>{item.voteCount}</span>
                </Space>
              ),
            ]}
          >
            <List.Item.Meta
              avatar={
                <Avatar>
                  {item.user.displayName?.[0] ?? item.user.username[0]}
                </Avatar>
              }
              title={item.user.displayName ?? item.user.username}
              description={
                <div>
                  <MarkdownContent content={item.content} />
                  <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
              }
            />
          </List.Item>
        )}
      />

      {user && (
        <Form form={form} onFinish={(v: { content: string }): void => replyMutation.mutate(v.content)}>
          <Form.Item name="content" rules={[{ required: true }]}>
            <Input.TextArea rows={4} placeholder={t('discussions.replyPlaceholder')} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={replyMutation.isPending}>
              {t('discussions.reply')}
            </Button>
          </Form.Item>
        </Form>
      )}
    </div>
  );
}
