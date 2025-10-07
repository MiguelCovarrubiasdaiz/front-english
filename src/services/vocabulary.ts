import { api } from '@/lib/api';

export const vocabularyService = {
  // Direct API methods
  getWords: api.vocabulary.getWords.bind(api.vocabulary),
  createWord: api.vocabulary.createWord.bind(api.vocabulary),
  updateWord: api.vocabulary.updateWord.bind(api.vocabulary),
  deleteWord: api.vocabulary.deleteWord.bind(api.vocabulary),
  reviewWord: api.vocabulary.reviewWord.bind(api.vocabulary),
  getReviewWords: api.vocabulary.getReviewWords.bind(api.vocabulary),

  // Helper methods
  async getMasteredWords() {
    return api.vocabulary.getWords({ isMastered: 'true' });
  },

  async getWordsByDifficulty(difficultyLevel: number) {
    return api.vocabulary.getWords({ difficultyLevel: difficultyLevel.toString() });
  },

  async searchWords(query: string) {
    return api.vocabulary.getWords({ search: query });
  },

  async markAsMastered(id: string) {
    return api.vocabulary.updateWord(id, { isMastered: true });
  },

  async bulkDelete(ids: string[]) {
    return api.post('/vocabulary/bulk-delete', { ids });
  }
};