export interface PracticeTemplate {
  id: number;
  title: string;
  category: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  phrases: string[];
  prompts: string[];
}

export interface PracticeSession {
  id: number;
  sessionType: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  prompt?: string;
  response?: string;
  durationMinutes?: number;
  confidenceLevel?: number;
  notes?: string;
  createdAt: string;
}

export interface SessionFormData {
  sessionType: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  prompt: string;
  response: string;
  durationMinutes: string;
  confidenceLevel: string;
  notes: string;
}
