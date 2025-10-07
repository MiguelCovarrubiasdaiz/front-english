// Re-export all services for easy importing
export { authService } from './auth';
export { calendarService } from './calendar';
export { vocabularyService } from './vocabulary';
export { diaryService } from './diary';
export { practiceService } from './practice';
export { progressService } from './progress';
export { statsService } from './stats';

// Individual imports
import { authService } from './auth';
import { calendarService } from './calendar';
import { vocabularyService } from './vocabulary';
import { diaryService } from './diary';
import { practiceService } from './practice';
import { progressService } from './progress';
import { statsService } from './stats';

// Grouped exports for convenience
export const services = {
  auth: authService,
  calendar: calendarService,
  vocabulary: vocabularyService,
  diary: diaryService,
  practice: practiceService,
  progress: progressService,
  stats: statsService
};