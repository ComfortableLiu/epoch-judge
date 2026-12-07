import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, Radio, Select, Typography, type RadioChangeEvent } from 'antd';
import { appMessage } from '../lib/app-message';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getProfile, updateProfile } from '../api/users';
import type { JudgeModeValue, LanguageValue, UserProfileResponse } from '@epoch-judge/shared';
import { useThemeMode } from '../hooks/useThemeMode';

const LANGS = ['JAVASCRIPT', 'PYTHON', 'JAVA', 'C', 'CPP', 'GO', 'RUST', 'KOTLIN'] as const;

type Profile = UserProfileResponse;

type PrefsPatch = {
  preferredLanguage: LanguageValue;
  preferredJudgeMode: JudgeModeValue;
};

export function SettingsPage(): ReactNode {
  const { t, i18n } = useTranslation();
  const { mode, setMode } = useThemeMode();
  const qc = useQueryClient();
  const prefsReady = useRef(false);

  const profile = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  const [preferredLanguage, setPreferredLanguage] = useState<LanguageValue>('PYTHON');
  const [preferredJudgeMode, setPreferredJudgeMode] = useState<JudgeModeValue>('ACM');

  useEffect(() => {
    if (!profile.data) return;
    prefsReady.current = false;
    setPreferredLanguage(profile.data.preferredLanguage ?? 'PYTHON');
    setPreferredJudgeMode(profile.data.preferredJudgeMode ?? 'ACM');
    queueMicrotask(() => {
      prefsReady.current = true;
    });
  }, [profile.data]);

  const savePrefs = useMutation({
    mutationFn: (body: PrefsPatch): Promise<UserProfileResponse> =>
      updateProfile(body),
    onSuccess: (): void => {
      void qc.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (e: Error): unknown => appMessage.error(e instanceof Error ? e.message : 'Error'),
  });

  const persistPrefs = useCallback(
    (patch: PrefsPatch) => {
      if (!prefsReady.current) return;
      savePrefs.mutate(patch);
    },
    [savePrefs],
  );

  return (
    <Card title={t('settings.title')}>
      <Typography.Title level={5}>{t('settings.judgePrefs')}</Typography.Title>
      <Typography.Paragraph type="secondary">
        {t('settings.judgePrefsHint')}
      </Typography.Paragraph>
      <Typography.Paragraph>{t('settings.preferredLanguage')}</Typography.Paragraph>
      <Select
        style={{ width: 240, marginBottom: 16 }}
        loading={profile.isLoading || savePrefs.isPending}
        value={preferredLanguage}
        onChange={(lang: LanguageValue): void => {
          setPreferredLanguage(lang);
          persistPrefs({ preferredLanguage: lang, preferredJudgeMode });
        }}
        options={LANGS.map((l) => ({ value: l, label: l }))}
      />
      <Typography.Paragraph>{t('settings.preferredJudgeMode')}</Typography.Paragraph>
      <Select
        style={{ width: 240, marginBottom: 32 }}
        loading={profile.isLoading || savePrefs.isPending}
        value={preferredJudgeMode}
        onChange={(judgeMode: JudgeModeValue): void => {
          setPreferredJudgeMode(judgeMode);
          persistPrefs({ preferredLanguage, preferredJudgeMode: judgeMode });
        }}
        options={[
          { value: 'ACM', label: 'ACM' },
          { value: 'OI', label: 'OI' },
        ]}
      />

      <Typography.Paragraph>{t('settings.language')}</Typography.Paragraph>
      <Select
        style={{ width: 200, marginBottom: 24 }}
        value={i18n.language}
        onChange={(lng: string): void => {
          void i18n.changeLanguage(lng);
          localStorage.setItem('epoch.locale', lng);
        }}
        options={[
          { value: 'zh-CN', label: '简体中文' },
          { value: 'en-US', label: 'English' },
        ]}
      />
      <Typography.Paragraph>{t('settings.theme')}</Typography.Paragraph>
      <Radio.Group value={mode} onChange={(e: RadioChangeEvent): void => setMode(e.target.value)}>
        <Radio.Button value="light">{t('settings.themeLight')}</Radio.Button>
        <Radio.Button value="dark">{t('settings.themeDark')}</Radio.Button>
        <Radio.Button value="system">{t('settings.themeSystem')}</Radio.Button>
      </Radio.Group>
    </Card>
  );
}
