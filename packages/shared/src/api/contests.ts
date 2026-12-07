import type {
  ContestVisibilityValue,
  JudgeModeValue,
} from './common';

export type ContestStatus = 'upcoming' | 'running' | 'ended';

export interface ContestListItemResponse {
  id: string;
  number: number;
  title: string;
  visibility: ContestVisibilityValue;
  judgeMode: JudgeModeValue;
  startAt: string;
  endAt: string;
  freezeAt: string | null;
  requiresPassword: boolean;
  problemCount: number;
  status: ContestStatus;
}

export interface AdminContestListItemResponse {
  id: string;
  number: number;
  title: string;
  visibility: ContestVisibilityValue;
  judgeMode: JudgeModeValue;
  startAt: string;
  endAt: string;
  freezeAt: string | null;
  createdAt: string;
  requiresPassword: boolean;
  _count: { problems: number; registrations: number; submissions: number };
}

export interface ContestProblemResponse {
  label: string;
  problem: { number: number; title: string };
}

export interface ContestDetailResponse {
  id: string;
  number: number;
  title: string;
  description: string;
  visibility: ContestVisibilityValue;
  judgeMode: JudgeModeValue;
  startAt: string;
  endAt: string;
  freezeAt: string | null;
  requiresPassword: boolean;
  accessGranted: boolean;
  accessDeniedReason: 'not_started' | 'password' | null;
  status: ContestStatus;
  canSubmit: boolean;
  previewMode: boolean;
  problems: ContestProblemResponse[];
}

export interface AdminContestDetailResponse {
  id: string;
  number: number;
  title: string;
  description: string;
  visibility: ContestVisibilityValue;
  judgeMode: JudgeModeValue;
  startAt: string;
  endAt: string;
  freezeAt: string | null;
  requiresPassword: boolean;
  problemIds: string[];
  problems: {
    problemId: string;
    label: string;
    number: number;
    title: string;
  }[];
}

export interface ContestRegistrationResponse {
  id: string;
  contestId: string;
  userId: string;
  passwordVerified: boolean;
  displayNameSnapshot: string;
  isStarTeam: boolean;
  createdAt: string;
}

export interface ContestRegistrationListItemResponse {
  userId: string;
  username: string;
  displayNameSnapshot: string;
  displayName: string;
  isStarTeam: boolean;
  passwordVerified: boolean;
  createdAt: string;
  currentDisplayName: string | null;
}

export interface ContestScoreboardRowResponse {
  userId: string;
  displayName: string;
  isStarTeam: boolean;
  rank: number | null;
  score: number | null;
  solved: number | null;
  penalty: number | null;
}
