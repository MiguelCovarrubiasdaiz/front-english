import { api } from '@/lib/api';

export const calendarService = {
  // Direct API methods
  getEvents: api.calendar.getEvents.bind(api.calendar),
  createEvent: api.calendar.createEvent.bind(api.calendar),
  updateEvent: api.calendar.updateEvent.bind(api.calendar),
  deleteEvent: api.calendar.deleteEvent.bind(api.calendar),

  // Helper methods
  async getEventsByDateRange(startDate: string, endDate: string) {
    return api.calendar.getEvents({ startDate, endDate });
  },

  async getUpcomingEvents(limit: number = 5) {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return api.calendar.getEvents({ startDate: today, endDate: nextWeek });
  },

  async getEventsByType(eventType: string) {
    return api.calendar.getEvents({ eventType });
  }
};