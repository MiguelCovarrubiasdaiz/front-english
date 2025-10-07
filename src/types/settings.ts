export interface UserProfile {
  name: string;
  email: string;
  weeklyGoalMinutes: number;
  proficiencyLevel: string;
  techStack: string;
  learningFocus: string;
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}