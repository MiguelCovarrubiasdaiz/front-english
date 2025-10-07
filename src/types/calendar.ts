export interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  eventType: 'class' | 'study' | 'practice';
  startDatetime: string;
  endDatetime: string;
  isRecurring: boolean;
  recurrencePattern?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCalendarEventData {
  title: string;
  description?: string;
  eventType: 'class' | 'study' | 'practice';
  startDatetime: string;
  endDatetime: string;
  isRecurring: boolean;
  recurrencePattern?: string;
}

export interface UpdateCalendarEventData {
  title?: string;
  description?: string;
  eventType?: 'class' | 'study' | 'practice';
  startDatetime?: string;
  endDatetime?: string;
  isRecurring?: boolean;
  recurrencePattern?: string;
}

export interface EventFormData {
  title: string;
  description: string;
  eventType: CalendarEvent['eventType'];
  startDatetime: string;
  endDatetime: string;
  isRecurring: boolean;
  recurrencePattern: string;
}
