import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TableSkeleton } from './TableSkeleton';

export function ProblemListSkeleton(): ReactNode {
  const { t } = useTranslation();
  return (
    <TableSkeleton
      title={t('problems.title')}
      rows={10}
      columns={4}
    />
  );
}
