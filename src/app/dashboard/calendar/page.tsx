'use client';

import { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { FiPlus, FiEdit, FiTrash2, FiCalendar } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { api } from '@/lib/api';
import { CalendarEvent, CreateCalendarEventData, UpdateCalendarEventData } from '@/types';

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

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(new Date());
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

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  useEffect(() => {
    fetchEvents();
  }, [currentWeek]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const weekEnd = addDays(weekStart, 6);
      const response = await api.calendar.getEvents({
        startDate: format(weekStart, 'yyyy-MM-dd'),
        endDate: format(weekEnd, 'yyyy-MM-dd')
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

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'class': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'study': return 'bg-green-100 text-green-800 border-green-200';
      case 'practice': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendario</h1>
          <p className="text-gray-600">Organiza tus clases y actividades de estudio</p>
        </div>
        <Button onClick={handleCreateEvent}>
          <FiPlus className="mr-2 h-4 w-4" />
          Nuevo Evento
        </Button>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow">
        <Button
          variant="ghost"
          onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
        >
          ← Semana anterior
        </Button>
        <h2 className="text-lg font-semibold">
          {format(weekStart, 'dd/MM')} - {format(addDays(weekStart, 6), 'dd/MM/yyyy')}
        </h2>
        <Button
          variant="ghost"
          onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
        >
          Siguiente semana →
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="grid grid-cols-7 gap-px bg-gray-200">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day) => (
            <div key={day} className="bg-gray-50 p-3 text-center font-medium text-gray-700">
              {day}
            </div>
          ))}

          {weekDays.map((day) => {
            const dayEvents = getEventsForDay(day);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={day.toISOString()}
                className={`bg-white p-3 min-h-[150px] ${isToday ? 'bg-blue-50' : ''}`}
              >
                <div className={`text-sm font-medium mb-2 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                  {format(day, 'd')}
                </div>

                <div className="space-y-1">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      className={`text-xs p-2 rounded border ${getEventTypeColor(event.eventType)} group cursor-pointer`}
                      onClick={() => handleEditEvent(event)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">{event.title}</span>
                        <div className="opacity-0 group-hover:opacity-100 flex space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditEvent(event);
                            }}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <FiEdit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(event.id);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <FiTrash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="text-gray-600">
                        {format(parseISO(event.startDatetime), 'HH:mm')} - {format(parseISO(event.endDatetime), 'HH:mm')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
              onChange={(e) => setFormData({
                ...formData,
                recurrencePattern: e.target.value,
                isRecurring: e.target.value !== ''
              })}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {editingEvent ? 'Actualizar' : 'Crear'} Evento
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}