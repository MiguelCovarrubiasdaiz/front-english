import { 
  FiHeadphones, 
  FiMic, 
  FiBook, 
  FiEdit3,
  FiTrendingUp,
  FiTarget,
  FiStar,
  FiAward,
  FiBriefcase,
  FiMessageSquare,
  FiPresentation,
  FiCode,
  FiDatabase,
  FiCloud,
  FiSmartphone,
  FiCheckCircle
} from 'react-icons/fi';

export const ActivityIcons = {
  listening: FiHeadphones,
  speaking: FiMic,
  reading: FiBook,
  writing: FiEdit3,
};

export const ProficiencyIcons: Record<string, any> = {
  beginner: FiBook,
  elementary: FiBook,
  intermediate: FiTarget,
  upper_intermediate: FiTrendingUp,
  advanced: FiAward,
  proficient: FiStar,
};

export const FocusIcons: Record<string, any> = {
  speaking: FiMic,
  technical: FiCode,
  interviews: FiBriefcase,
  presentations: FiPresentation,
  writing: FiEdit3,
  general: FiTarget,
};

export const TechStackIcons: Record<string, any> = {
  frontend: FiCode,
  backend: FiDatabase,
  fullstack: FiCode,
  mobile: FiSmartphone,
  devops: FiCloud,
  data: FiDatabase,
  qa: FiCheckCircle,
  other: FiCode,
};

export const SessionTypeIcons: Record<string, any> = {
  interview: FiBriefcase,
  daily_standup: FiMessageSquare,
  presentation: FiPresentation,
  conversation: FiMessageSquare,
};
