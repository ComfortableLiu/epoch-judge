import type {
  JudgeModeValue,
  LanguageValue,
  ProblemVisibilityValue,
} from './common';

export type ProblemPassStatus = 'PASSED' | 'FAILED' | 'NONE' | null;

export interface ProblemListItemResponse {
  id: string;
  number: number;
  title: string;
  difficulty: number;
  visibility: ProblemVisibilityValue;
  createdById: string | null;
  timeLimitMs: number;
  memoryLimitKb: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  passStatus: ProblemPassStatus;
}

export interface ProblemTestcaseResponse {
  id: string;
  ordinal: number;
  isSample: boolean;
  score: number;
}

export interface ProblemDetailResponse {
  id: string;
  number: number;
  title: string;
  statement: string;
  difficulty: number;
  visibility: ProblemVisibilityValue;
  timeLimitMs: number;
  memoryLimitKb: number;
  tags: string[];
  testcases: ProblemTestcaseResponse[];
}

export interface CreateProblemResponse {
  id: string;
  number: number;
  title: string;
  tags: string[];
}

export interface ProblemMutationResponse {
  id: string;
  number: number;
  title: string;
  statement: string;
  difficulty: number;
  visibility: ProblemVisibilityValue;
  timeLimitMs: number;
  memoryLimitKb: number;
  tags: string[];
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitContextResponse {
  problemId: string;
  number: number;
  title: string;
  judgeMode: JudgeModeValue;
  judgeModeLocked: boolean;
  language: LanguageValue;
  contest: {
    id: string;
    title: string;
    judgeMode: JudgeModeValue;
  } | null;
}

export interface TestcaseSummaryResponse extends ProblemTestcaseResponse {
  inputSize: number;
  outputSize: number;
}

export interface TestcaseDetailResponse extends ProblemTestcaseResponse {
  input: string;
  output: string;
}
