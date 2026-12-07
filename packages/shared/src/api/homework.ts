import type { ProblemOptionResponse } from './common';

export interface HomeworkProblemResponse extends ProblemOptionResponse {
  completed: boolean | null;
}

export interface HomeworkListItemResponse {
  id: string;
  title: string;
  description: string;
  deadline: string;
  createdAt: string;
  className: string;
  classId: string;
  problemCount: number;
  completedProblems: number | null;
  problems: HomeworkProblemResponse[];
}

export interface HomeworkProblemAssignmentResponse {
  id: string;
  homeworkId: string;
  problemId: string;
  ordinal: number;
}

export interface HomeworkCreateResponse {
  id: string;
  classId: string;
  title: string;
  description: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
  problems: HomeworkProblemAssignmentResponse[];
}

export interface HomeworkStudentStatsResponse {
  userId: string;
  username: string;
  displayName: string | null;
  completedProblems: number;
  totalProblems: number;
  completionRate: number;
}

export interface HomeworkStatsResponse {
  homeworkId: string;
  title: string;
  deadline: string;
  className: string;
  totalProblems: number;
  totalMembers: number;
  totalSubmissions: number;
  avgCompletionRate: number;
  notSubmittedCount: number;
  notSubmitted: {
    userId: string;
    username: string;
    displayName: string | null;
  }[];
  students: HomeworkStudentStatsResponse[];
  problems: ProblemOptionResponse[];
}
