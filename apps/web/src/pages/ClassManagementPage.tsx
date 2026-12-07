import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Form, Input, message, Modal, Space, Table, Tabs, Tag, Tooltip } from 'antd';
import type { MessageType } from 'antd/es/message/interface';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { decodeTokenPayload, getToken } from '../api/client';
import { createClass, getMyClasses, listClassMembers, removeClassMember } from '../api/classes';
import type {
  ClassMemberResponse,
  ClassResponse,
  ClassSummaryResponse,
  MyClassesResponse,
  OkResponse,
} from '@epoch-judge/shared';

type ClassRow = ClassSummaryResponse;
type MemberRow = ClassMemberResponse;

export function ClassManagementPage(): ReactNode {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const nav = useNavigate();
  const [createForm] = Form.useForm();
  const [createOpen, setCreateOpen] = useState(false);
  const [memberModal, setMemberModal] = useState<{ classId: string; className: string } | null>(null);

  const token = getToken();
  const payload = token ? decodeTokenPayload(token) : null;
  const isTeacher = payload?.role === 'ADMIN' || payload?.role === 'PROBLEM_EDITOR';

  const { data, isLoading } = useQuery({
    queryKey: ['classes', 'my'],
    queryFn: getMyClasses,
    placeholderData: keepPreviousData,
  });

  const createMut = useMutation({
    mutationFn: (values: { name: string; description?: string }): Promise<ClassResponse> =>
      createClass(values),
    onSuccess: (): void => {
      message.success(t('common.success'));
      setCreateOpen(false);
      createForm.resetFields();
      qc.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (e: Error): MessageType => message.error(e.message),
  });

  const taughtColumns: ColumnsType<ClassRow> = useMemo(
    () => [
      { title: t('classes.colName'), dataIndex: 'name', key: 'name' },
      { title: t('classes.colDescription'), dataIndex: 'description', key: 'description', ellipsis: true },
      { title: t('classes.colMembers'), dataIndex: 'memberCount', key: 'members', width: 80 },
      { title: t('classes.colHomeworks'), dataIndex: 'homeworkCount', key: 'homeworks', width: 80 },
      {
        title: t('classes.colCode'),
        dataIndex: 'invitationCode',
        key: 'code',
        width: 120,
        render: (code: string): ReactNode => (
          <Tooltip title={t('classes.copyCode')}>
            <Tag
              style={{ cursor: 'pointer' }}
              onClick={(): void => {
                navigator.clipboard.writeText(code);
                message.success(t('classes.copied'));
              }}
            >
              {code}
            </Tag>
          </Tooltip>
        ),
      },
      {
        title: t('classes.colActions'),
        key: 'actions',
        width: 160,
        render: (_: unknown, row: ClassRow): ReactNode => (
          <Space>
            <Button size="small" onClick={(): void => setMemberModal({ classId: row.id, className: row.name })}>
              {t('classes.viewMembers')}
            </Button>
            <Button size="small" onClick={(): void => { nav(`/homework?classId=${row.id}`); }}>
              {t('homework.title')}
            </Button>
          </Space>
        ),
      },
    ],
    [t, nav],
  );

  const joinedColumns: ColumnsType<ClassRow> = useMemo(
    () => [
      { title: t('classes.colName'), dataIndex: 'name', key: 'name' },
      { title: t('classes.colDescription'), dataIndex: 'description', key: 'description', ellipsis: true },
      { title: t('classes.colMembers'), dataIndex: 'memberCount', key: 'members', width: 80 },
      { title: t('classes.colHomeworks'), dataIndex: 'homeworkCount', key: 'homeworks', width: 80 },
      {
        title: t('classes.colActions'),
        key: 'actions',
        width: 100,
        render: (_: unknown, row: ClassRow): ReactNode => (
          <Button size="small" onClick={(): void => { nav(`/homework?classId=${row.id}`); }}>
            {t('homework.title')}
          </Button>
        ),
      },
    ],
    [t, nav],
  );

  return (
    <>
      <Card
        title={t('classes.title')}
        extra={
          isTeacher && (
            <Button type="primary" onClick={(): void => setCreateOpen(true)}>
              {t('classes.create')}
            </Button>
          )
        }
      >
        <Tabs
          items={[
            ...(isTeacher
              ? [
                  {
                    key: 'taught',
                    label: t('classes.tabTaught'),
                    children: (
                      <Table<ClassRow>
                        dataSource={data?.taught ?? []}
                        rowKey="id"
                        columns={taughtColumns}
                        loading={isLoading}
                        pagination={false}
                        locale={{ emptyText: t('classes.noTaughtClasses') }}
                      />
                    ),
                  },
                ]
              : []),
            {
              key: 'joined',
              label: t('classes.tabJoined'),
              children: (
                <Table<ClassRow>
                  dataSource={data?.joined ?? []}
                  rowKey="id"
                  columns={joinedColumns}
                  loading={isLoading}
                  pagination={false}
                  locale={{ emptyText: t('classes.noJoinedClasses') }}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title={t('classes.createTitle')}
        open={createOpen}
        onCancel={(): void => setCreateOpen(false)}
        onOk={(): void => createForm.submit()}
        confirmLoading={createMut.isPending}
      >
        <Form form={createForm} layout="vertical" onFinish={(v: { name: string; description?: string }): void => createMut.mutate(v)}>
          <Form.Item name="name" label={t('classes.name')} rules={[{ required: true, message: t('classes.nameRequired') }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label={t('classes.description')}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {memberModal && (
        <MemberListModal
          classId={memberModal.classId}
          className={memberModal.className}
          isTeacher={isTeacher}
          onClose={(): void => setMemberModal(null)}
        />
      )}
    </>
  );
}

function MemberListModal({
  classId,
  className,
  isTeacher,
  onClose,
}: {
  classId: string;
  className: string;
  isTeacher: boolean;
  onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['classes', classId, 'members'],
    queryFn: (): Promise<ClassMemberResponse[]> => listClassMembers(classId),
  });

  const removeMut = useMutation({
    mutationFn: (userId: string): Promise<OkResponse> =>
      removeClassMember(classId, userId),
    onSuccess: (): void => {
      message.success(t('classes.removeSuccess'));
      qc.invalidateQueries({ queryKey: ['classes', classId, 'members'] });
      qc.invalidateQueries({ queryKey: ['classes'] });
    },
    onError: (e: Error): MessageType => message.error(e.message),
  });

  const columns: ColumnsType<MemberRow> = [
    { title: t('classes.colUsername'), dataIndex: 'username', key: 'username' },
    { title: t('classes.colDisplayName'), dataIndex: 'displayName', key: 'displayName', render: (v: string | null): string => v || '—' },
    { title: t('classes.colJoinedAt'), dataIndex: 'joinedAt', key: 'joinedAt', render: (v: string): string => new Date(v).toLocaleString() },
    ...(isTeacher
      ? [
          {
            title: t('classes.colActions'),
            key: 'actions',
            width: 80,
            render: (_: unknown, row: MemberRow): ReactNode => (
              <Button
                danger
                size="small"
                onClick={(): void => {
                  Modal.confirm({
                    title: t('classes.removeConfirm'),
                    onOk: (): void => removeMut.mutate(row.userId),
                  });
                }}
              >
                {t('classes.removeMember')}
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <Modal
      title={t('classes.memberList', { name: className })}
      open
      onCancel={onClose}
      footer={null}
      width={640}
    >
      <Table<MemberRow>
        dataSource={data ?? []}
        rowKey="userId"
        columns={columns}
        loading={isLoading}
        pagination={false}
        size="small"
      />
    </Modal>
  );
}
