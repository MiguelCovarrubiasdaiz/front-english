export interface VocabularyWord {
  id: number;
  word: string;
  definition: string;
  context?: string;
  difficultyLevel: number;
  timesReviewed: number;
  nextReviewDate?: string;
  isMastered: boolean;
  createdAt: string;
}

export interface WordFormData {
  word: string;
  definition: string;
  context: string;
  difficultyLevel: string;
}
