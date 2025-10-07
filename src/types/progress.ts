export interface ProgressLog {
  id: number;
  activityType: 'listening' | 'speaking' | 'reading' | 'writing';
  description: string;
  durationMinutes: number;
  date: string;
  notes?: string;
  createdAt: string;
}

export interface LogFormData {
  activityType: 'listening' | 'speaking' | 'reading' | 'writing';
  description: string;
  durationMinutes: string;
  date: string;
  notes: string;
}

export interface ProgressSummary {
  summary: Array<{
    activityType: string;
    totalMinutes: string;
    sessionCount: string;
  }>;
  totalMinutes: number;
  totalHours: string;
}

export interface DateFilter {
  startDate: string;
  endDate: string;
}
