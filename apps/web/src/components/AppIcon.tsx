import type { ReactNode } from 'react';
import { Home, BookOpen, Trophy, List, Setting, User, Login, Logout, People, Bookmark } from '@icon-park/react';

const map = {
  home: Home,
  problems: BookOpen,
  contests: Trophy,
  submissions: List,
  settings: Setting,
  user: User,
  login: Login,
  logout: Logout,
  classes: People,
  homework: Bookmark,
} as const;

export type AppIconName = keyof typeof map;

interface AppIconProps {
  size?: number | string;
  theme?: 'outline' | 'filled' | 'two-tone' | 'multi-color';
  spin?: boolean;
  fill?: string | string[];
}

export function AppIcon({
  name,
  ...props
}: AppIconProps & { name: AppIconName }): ReactNode {
  const Cmp = map[name];
  return <Cmp theme="outline" size="18" {...props} />;
}
