'use client';

import { useState, useEffect } from 'react';
import {
  format,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  endOfWeek,
  addDays,
  addMonths,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  eachDayOfInterval,
  startOfDay,
  endOfDay
} from 'date-fns';
import { es } from 'date-fns/locale';
import { FiPlus, FiEdit, FiTrash2, FiCalendar, FiChevronLeft, FiChevronRight, FiGrid, FiList, FiClock } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { api } from '@/lib/api';
import { CalendarEvent, CreateCalendarEventData, UpdateCalendarEventData } from '@/types';

type ViewMode = 'month' | 'week' | 'day';

interface EventFormData {
  title: string;
  description: string;
  eventType: CalendarEvent['eventType'];
  startDatetime: string;
  endDatetime: string;
  isRecurring: boolean;
  recurrencePattern: string;
}

const eventTypeOptions = [
  { value: 'class', label: 'Clase' },
  { value: 'study', label: 'Estudio' },
  { value: 'practice', label: 'Práctica' }
];

const recurrenceOptions = [
  { value: '', label: 'No repetir' },
  { value: 'daily', label: 'Diario' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensual' }
];

const hours = Array.from({ length: 24 }, (_, i) => i);

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    eventType: 'study',
    startDatetime: '',
    endDatetime: '',
    isRecurring: false,
    recurrencePattern: ''
  });

  useEffect(() => {
    fetchEvents();
  }, [currentDate, viewMode]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      let startDate, endDate;

      if (viewMode === 'month') {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
        endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
      } else if (viewMode === 'week') {
        startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
        endDate = addDays(startDate, 6);
      } else {
        startDate = startOfDay(currentDate);
        endDate = endOfDay(currentDate);
      }

      const response = await api.calendar.getEvents({
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd')
      });

      if (response?.events) {
        setEvents(response.events);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      eventType: 'study',
      startDatetime: '',
      endDatetime: '',
      isRecurring: false,
      recurrencePattern: ''
    });
    setIsModalOpen(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      eventType: event.eventType,
      startDatetime: format(parseISO(event.startDatetime), "yyyy-MM-dd'T'HH:mm"),
      endDatetime: format(parseISO(event.endDatetime), "yyyy-MM-dd'T'HH:mm"),
      isRecurring: event.isRecurring,
      recurrencePattern: event.recurrencePattern || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const eventData: CreateCalendarEventData = {
        title: formData.title,
        description: formData.description || undefined,
        eventType: formData.eventType,
        startDatetime: formData.startDatetime,
        endDatetime: formData.endDatetime,
        isRecurring: formData.isRecurring,
        recurrencePattern: formData.recurrencePattern || undefined
      };

      if (editingEvent) {
        await api.calendar.updateEvent(editingEvent.id, { ...eventData, id: editingEvent.id });
      } else {
        await api.calendar.createEvent(eventData);
      }

      setIsModalOpen(false);
      fetchEvents();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      try {
        await api.calendar.deleteEvent(eventId);
        fetchEvents();
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  };

  const getEventsForDay = (day: Date) => {
    return events.filter(event =>
      isSameDay(parseISO(event.startDatetime), day)
    );
  };

  const getEventsForHour = (hour: number) => {
    return events.filter(event => {
      const eventDate = parseISO(event.startDatetime);
      return isSameDay(eventDate, currentDate) && eventDate.getHours() === hour;
    });
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'class':
        return {
          bg: 'bg-gradient-to-r from-blue-500 to-cyan-500',
          text: 'text-white',
          border: 'border-blue-300'
        };
      case 'study':
        return {
          bg: 'bg-gradient-to-r from-green-500 to-emerald-500',
          text: 'text-white',
          border: 'border-green-300'
        };
      case 'practice':
        return {
          bg: 'bg-gradient-to-r from-purple-500 to-pink-500',
          text: 'text-white',
          border: 'border-purple-300'
        };
      default:
        return {
          bg: 'bg-gray-500',
          text: 'text-white',
          border: 'border-gray-300'
        };
    }
  };

  const navigate = (direction: 'prev' | 'next') => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, direction === 'next' ? 1 : -1));
    } else if (viewMode === 'week') {
      setCurrentDate(addDays(currentDate, direction === 'next' ? 7 : -7));
    } else {
      setCurrentDate(addDays(currentDate, direction === 'next' ? 1 : -1));
    }
  };

  const getTitle = () => {
    if (viewMode === 'month') {
      return format(currentDate, 'MMMM yyyy', { locale: es });
    } else if (viewMode === 'week') {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = addDays(weekStart, 6);
      return `${format(weekStart, 'dd MMM')} - ${format(weekEnd, 'dd MMM yyyy', { locale: es })}`;
    } else {
      return format(currentDate, 'dd MMMM yyyy', { locale: es });
    }
  };

  // Render Month View
  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    return (
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-700/50 overflow-hidden">
        <div className="grid grid-cols-7 gap-px bg-gray-800">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day) => (
            <div key={day} className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 text-center font-bold text-gray-200">
              {day}
            </div>
          ))}

          {days.map((day) => {
            const dayEvents = getEventsForDay(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isDayToday = isToday(day);

            return (
              <div
                key={day.toISOString()}
                className={`bg-gray-900 p-3 min-h-[120px] transition-all hover:bg-gray-800 ${
                  !isCurrentMonth ? 'opacity-40' : ''
                } ${isDayToday ? 'bg-gray-800 border-2 border-blue-500' : ''}`}
              >
                <div
                  className={`text-sm font-bold mb-2 ${
                    isDayToday
                      ? 'w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center'
                      : 'text-gray-300'
                  }`}
                >
                  {format(day, 'd')}
                </div>

                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => {
                    const colors = getEventTypeColor(event.eventType);
                    return (
                      <div
                        key={event.id}
                        className={`text-xs p-2 rounded-lg ${colors.bg} ${colors.text} shadow-sm cursor-pointer hover:shadow-md transition-shadow`}
                        onClick={() => handleEditEvent(event)}
                      >
                        <div className="font-semibold truncate">{event.title}</div>
                        <div className="text-xs opacity-90">
                          {format(parseISO(event.startDatetime), 'HH:mm')}
                        </div>
                      </div>
                    );
                  })}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-400 pl-2">+{dayEvents.length - 3} más</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Week View
  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-700/50 overflow-hidden">
        <div className="grid grid-cols-7 gap-px bg-gray-800">
          {weekDays.map((day) => {
            const isDayToday = isToday(day);
            return (
              <div
                key={day.toISOString()}
                className={`bg-gradient-to-br ${
                  isDayToday ? 'from-gray-700 to-gray-800' : 'from-gray-800 to-gray-900'
                } p-4 text-center`}
              >
                <div className="text-sm font-medium text-gray-400">
                  {format(day, 'EEE', { locale: es })}
                </div>
                <div
                  className={`text-2xl font-bold ${
                    isDayToday
                      ? 'w-12 h-12 mx-auto rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center'
                      : 'text-gray-200'
                  }`}
                >
                  {format(day, 'd')}
                </div>
              </div>
            );
          })}

          {weekDays.map((day) => {
            const dayEvents = getEventsForDay(day);

            return (
              <div
                key={`events-${day.toISOString()}`}
                className="bg-gray-900 p-4 min-h-[400px]"
              >
                <div className="space-y-2">
                  {dayEvents.map((event) => {
                    const colors = getEventTypeColor(event.eventType);
                    return (
                      <div
                        key={event.id}
                        className={`p-3 rounded-xl ${colors.bg} ${colors.text} shadow-lg cursor-pointer hover:scale-105 transition-transform group`}
                        onClick={() => handleEditEvent(event)}
                      >
                        <div className="font-bold mb-1">{event.title}</div>
                        <div className="text-xs opacity-90">
                          {format(parseISO(event.startDatetime), 'HH:mm')} -{' '}
                          {format(parseISO(event.endDatetime), 'HH:mm')}
                        </div>
                        {event.description && (
                          <div className="text-xs mt-2 opacity-80 line-clamp-2">
                            {event.description}
                          </div>
                        )}
                        <div className="opacity-0 group-hover:opacity-100 flex gap-2 mt-2 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditEvent(event);
                            }}
                            className="text-white/80 hover:text-white"
                          >
                            <FiEdit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(event.id);
                            }}
                            className="text-white/80 hover:text-white"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Day View
  const renderDayView = () => {
    return (
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-700/50 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
          <h3 className="text-2xl font-bold text-white">
            {format(currentDate, 'EEEE, dd MMMM yyyy', { locale: es })}
          </h3>
        </div>
        <div className="divide-y divide-gray-800">
          {hours.map((hour) => {
            const hourEvents = getEventsForHour(hour);
            return (
              <div key={hour} className="flex hover:bg-gray-800 transition-colors">
                <div className="w-24 p-4 text-sm font-medium text-gray-400 bg-gray-900">
                  {format(new Date().setHours(hour, 0, 0, 0), 'HH:mm')}
                </div>
                <div className="flex-1 p-4 space-y-2">
                  {hourEvents.map((event) => {
                    const colors = getEventTypeColor(event.eventType);
                    return (
                      <div
                        key={event.id}
                        className={`p-4 rounded-xl ${colors.bg} ${colors.text} shadow-lg cursor-pointer hover:scale-105 transition-transform group`}
                        onClick={() => handleEditEvent(event)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-bold text-lg mb-1">{event.title}</div>
                            <div className="text-sm opacity-90">
                              {format(parseISO(event.startDatetime), 'HH:mm')} -{' '}
                              {format(parseISO(event.endDatetime), 'HH:mm')}
                            </div>
                            {event.description && (
                              <div className="text-sm mt-2 opacity-80">{event.description}</div>
                            )}
                          </div>
                          <div className="opacity-0 group-hover:opacity-100 flex gap-2 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditEvent(event);
                              }}
                              className="p-2 rounded-lg bg-white/20 hover:bg-white/30"
                            >
                              <FiEdit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteEvent(event.id);
                              }}
                              className="p-2 rounded-lg bg-white/20 hover:bg-white/30"
                            >
                              <FiTrash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gray-900/90 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-gray-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-10" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Calendario
            </h1>
            <p className="text-gray-300">Organiza tus clases y actividades de estudio</p>
          </div>
          <button
            onClick={handleCreateEvent}
            className="group relative px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
            <div className="relative flex items-center gap-2">
              <FiPlus className="h-5 w-5" />
              Nuevo Evento
            </div>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-gray-700/50">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* View Mode Selector */}
          <div className="flex gap-2 bg-gray-800 rounded-xl p-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewMode === 'month'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <FiGrid className="inline h-4 w-4 mr-2" />
              Mes
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewMode === 'week'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <FiList className="inline h-4 w-4 mr-2" />
              Semana
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewMode === 'day'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <FiClock className="inline h-4 w-4 mr-2" />
              Día
            </button>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('prev')}
              className="p-2 rounded-xl hover:bg-gray-800 transition-colors"
            >
              <FiChevronLeft className="h-6 w-6 text-gray-300" />
            </button>
            <h2 className="text-lg font-bold text-gray-100 min-w-[200px] text-center capitalize">
              {getTitle()}
            </h2>
            <button
              onClick={() => navigate('next')}
              className="p-2 rounded-xl hover:bg-gray-800 transition-colors"
            >
              <FiChevronRight className="h-6 w-6 text-gray-300" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 font-medium text-gray-200 transition-colors"
            >
              Hoy
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Views */}
      {viewMode === 'month' && renderMonthView()}
      {viewMode === 'week' && renderWeekView()}
      {viewMode === 'day' && renderDayView()}

      {/* Event Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEvent ? 'Editar Evento' : 'Nuevo Evento'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Título"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tipo"
              value={formData.eventType}
              onChange={(e) => setFormData({ ...formData, eventType: e.target.value as any })}
              options={eventTypeOptions}
            />

            <Select
              label="Repetir"
              value={formData.recurrencePattern}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  recurrencePattern: e.target.value,
                  isRecurring: e.target.value !== ''
                })
              }
              options={recurrenceOptions}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Fecha y hora inicio"
              type="datetime-local"
              value={formData.startDatetime}
              onChange={(e) => setFormData({ ...formData, startDatetime: e.target.value })}
              required
            />

            <Input
              label="Fecha y hora fin"
              type="datetime-local"
              value={formData.endDatetime}
              onChange={(e) => setFormData({ ...formData, endDatetime: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editingEvent ? 'Actualizar' : 'Crear'} Evento</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}