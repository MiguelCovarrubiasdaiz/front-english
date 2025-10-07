import { api } from '@/lib/api';

export const diaryService = {
  // Direct API methods
  getEntries: api.diary.getEntries.bind(api.diary),
  getEntry: api.diary.getEntry.bind(api.diary),
  createEntry: api.diary.createEntry.bind(api.diary),
  updateEntry: api.diary.updateEntry.bind(api.diary),
  deleteEntry: api.diary.deleteEntry.bind(api.diary),
  exportToPdf: api.diary.exportToPdf.bind(api.diary),

  // Helper methods
  async getEntriesByDateRange(startDate: string, endDate: string) {
    return api.diary.getEntries({ startDate, endDate });
  },

  async searchEntries(query: string) {
    return api.diary.getEntries({ search: query });
  },

  async getEntriesByMonth(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];
    return this.getEntriesByDateRange(startDate, endDate);
  }
};