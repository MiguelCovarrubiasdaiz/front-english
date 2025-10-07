export interface User {
  id: number;
  email: string;
  name: string;
  weeklyGoalMinutes: number;
  proficiencyLevel: 'beginner' | 'elementary' | 'intermediate' | 'upper_intermediate' | 'advanced' | 'proficient';
  techStack: 'frontend' | 'backend' | 'fullstack' | 'mobile' | 'devops' | 'data' | 'qa' | 'other';
  learningFocus: 'speaking' | 'technical' | 'interviews' | 'presentations' | 'writing' | 'general';
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  weeklyGoalMinutes?: number;
  proficiencyLevel?: User['proficiencyLevel'];
  techStack?: User['techStack'];
  learningFocus?: User['learningFocus'];
}

export interface AuthResponse {
  token: string;
  user: User;
}