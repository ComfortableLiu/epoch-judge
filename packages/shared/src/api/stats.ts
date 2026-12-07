export interface PlatformStatsResponse {
  dau: number;
  totalSubmissions: number;
  todaySubmissions: number;
  avgJudgeLatencyMs: number;
  onlineJudgeNodes: number;
  submissionTrend: { date: string; count: number }[];
  popularProblems: {
    problemId: string;
    number: number;
    title: string;
    submissionCount: number;
  }[];
  languageDistribution: { language: string; count: number }[];
  updatedAt: string;
}
