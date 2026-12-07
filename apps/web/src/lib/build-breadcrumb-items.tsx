import type { TFunction } from 'i18next';
import { Link, matchPath } from 'react-router-dom';

export type BreadcrumbItem = {
  key: string;
  title: React.ReactNode;
};

type RouteBuilder = (
  params: Record<string, string | undefined>,
  dynamicTitle: string | undefined,
  t: TFunction,
) => BreadcrumbItem[];

const ROUTES: { pattern: string; build: RouteBuilder }[] = [
  {
    pattern: '/problems/:number/submit',
    build: (p: Record<string, string | undefined>, dynamic: string | undefined, t: TFunction): BreadcrumbItem[] => {
      const num = p.number!;
      const problemLabel = dynamic ?? `#${num}`;
      return [
        { key: 'problems', title: <Link to="/problems">{t('nav.problems')}</Link> },
        {
          key: 'problem',
          title: <Link to={`/problems/${num}`}>{problemLabel}</Link>,
        },
        { key: 'submit', title: t('problems.submit') },
      ];
    },
  },
  {
    pattern: '/problems/:number',
    build: (p: Record<string, string | undefined>, dynamic: string | undefined, t: TFunction): BreadcrumbItem[] => {
      const num = p.number!;
      const label = dynamic ?? `#${num}`;
      return [
        { key: 'problems', title: <Link to="/problems">{t('nav.problems')}</Link> },
        {
          key: 'problem',
          title: <Link to={`/problems/${num}`}>{label}</Link>,
        },
      ];
    },
  },
  {
    pattern: '/submissions/:number',
    build: (p: Record<string, string | undefined>, dynamic: string | undefined, t: TFunction): BreadcrumbItem[] => [
      { key: 'submissions', title: <Link to="/submissions">{t('nav.submissions')}</Link> },
      { key: 'submission', title: dynamic ?? `#${p.number}` },
    ],
  },
  {
    pattern: '/contests/:number',
    build: (p: Record<string, string | undefined>, dynamic: string | undefined, t: TFunction): BreadcrumbItem[] => [
      { key: 'contests', title: <Link to="/contests">{t('nav.contests')}</Link> },
      { key: 'contest', title: dynamic ?? `#${p.number}` },
    ],
  },
  { pattern: '/problems', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'problems', title: t('nav.problems') }] },
  { pattern: '/contests', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'contests', title: t('nav.contests') }] },
  {
    pattern: '/submissions',
    build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'submissions', title: t('nav.submissions') }],
  },
  { pattern: '/settings', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'settings', title: t('settings.title') }] },
  { pattern: '/admin', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'admin', title: t('nav.admin') }] },
  { pattern: '/profile', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'profile', title: t('nav.profile') }] },
  { pattern: '/admin', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'admin', title: t('nav.admin') }] },
  { pattern: '/login', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'login', title: t('nav.login') }] },
  { pattern: '/register', build: (_: Record<string, string | undefined>, __: string | undefined, t: TFunction): BreadcrumbItem[] => [{ key: 'register', title: t('nav.register') }] },
];

export function buildBreadcrumbItems(
  pathname: string,
  t: TFunction,
  dynamicTitle?: string,
): BreadcrumbItem[] {
  if (pathname === '/') return [];

  const home: BreadcrumbItem = {
    key: 'home',
    title: <Link to="/">{t('nav.home')}</Link>,
  };

  for (const { pattern, build } of ROUTES) {
    const match = matchPath({ path: pattern, end: true }, pathname);
    if (!match) continue;
    return [home, ...build(match.params, dynamicTitle, t)];
  }

  return [home];
}
