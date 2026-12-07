import { Button, Card, Form, Input } from 'antd';
import type { ReactNode } from 'react';
import { appMessage } from '../lib/app-message';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { setToken } from '../api/client';
import { register, type RegisterRequest } from '../api/auth';

export function RegisterPage(): ReactNode {
  const { t } = useTranslation();
  const nav = useNavigate();

  return (
    <Card title={t('nav.register')} style={{ maxWidth: 400, margin: '0 auto' }}>
      <Form
        layout="vertical"
        onFinish={async (values: RegisterRequest): Promise<void> => {
          try {
            const res = await register(values);
            setToken(res.accessToken);
            nav('/problems');
          } catch (e) {
            appMessage.error(e instanceof Error ? e.message : 'Error');
          }
        }}
      >
        <Form.Item name="username" label={t('auth.username')} rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label={t('auth.email')}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label={t('auth.password')} rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          {t('nav.register')}
        </Button>
      </Form>
    </Card>
  );
}
