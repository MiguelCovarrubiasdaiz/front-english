import { api } from '@/lib/api';

export const progressService = {
  // Direct API methods
  getLogs: api.progress.getLogs.bind(api.progress),
  createLog: api.progress.createLog.bind(api.progress),
  updateLog: api.progress.updateLog.bind(api.progress),
  deleteLog: api.progress.deleteLog.bind(api.progress),
  getSummary: api.progress.getSummary.bind(api.progress),

  // Helper methods
  async getLogsByActivity(activityType: string) {
    return api.progress.getLogs({ activityType });
  },

  async getLogsByDateRange(startDate: string, endDate: string) {
    return api.progress.getLogs({ startDate, endDate });
  },

  async getTodaysLogs() {
    const today = new Date().toISOString().split('T')[0];
    return this.getLogsByDateRange(today, today);
  },

  async getWeeklyLogs() {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    return this.getLogsByDateRange(
      weekStart.toISOString().split('T')[0],
      weekEnd.toISOString().split('T')[0]
    );
  },

  async getMonthlyLogs(year?: number, month?: number) {
    const now = new Date();
    const targetYear = year || now.getFullYear();
    const targetMonth = month || now.getMonth() + 1;
    const startDate = new Date(targetYear, targetMonth - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(targetYear, targetMonth, 0).toISOString().split('T')[0];
    return this.getLogsByDateRange(startDate, endDate);
  }
};