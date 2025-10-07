import { api } from '@/lib/api';

export const practiceService = {
  // Direct API methods
  getTemplates: api.practice.getTemplates.bind(api.practice),
  getTemplate: api.practice.getTemplate.bind(api.practice),
  getRandomPrompt: api.practice.getRandomPrompt.bind(api.practice),
  getSessions: api.practice.getSessions.bind(api.practice),
  createSession: api.practice.createSession.bind(api.practice),
  updateSession: api.practice.updateSession.bind(api.practice),
  deleteSession: api.practice.deleteSession.bind(api.practice),

  // Helper methods
  async getSessionsByType(sessionType: string) {
    return api.practice.getSessions({ sessionType });
  },

  async getSessionsByDateRange(startDate: string, endDate: string) {
    return api.practice.getSessions({ startDate, endDate });
  },

  async getTemplatesByCategory(category: string) {
    return api.practice.getTemplates(category);
  }
};