export interface DashboardStats {
  weeklyProgress: {
    current: number;
    goal: number;
    percentage: string;
    breakdown: Array<{
      activityType: string;
      totalMinutes: string;
    }>;
  };
  vocabulary: {
    total: string;
    mastered: string;
    needsReview: string;
  };
  thisWeek: {
    diaryEntries: number;
    practiceSessions: number;
  };
}

export interface ActivityDistribution {
  distribution: Array<{
    activityType: string;
    totalMinutes: string;
    sessionCount: string;
    avgDuration: string;
    percentage: string;
  }>;
  totalMinutes: number;
}
