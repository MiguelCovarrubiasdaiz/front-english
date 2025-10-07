import { api } from '@/lib/api';

export const statsService = {
  // Direct API methods
  getDashboard: api.stats.getDashboard.bind(api.stats),
  getProgressHistory: api.stats.getProgressHistory.bind(api.stats),
  getVocabularyGrowth: api.stats.getVocabularyGrowth.bind(api.stats),
  getActivityDistribution: api.stats.getActivityDistribution.bind(api.stats),

  // Helper methods
  async getCurrentWeekStats() {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekStartDate = weekStart.toISOString().split('T')[0];
    return api.get(`/stats/weekly?weekStartDate=${weekStartDate}`);
  }
};