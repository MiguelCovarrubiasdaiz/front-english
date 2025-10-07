'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FiPlus, FiEdit, FiTrash2, FiTrendingUp, FiTarget } from 'react-icons/fi';
import { api } from '@/lib/api';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ProgressLog {
  id: number;
  activityType: 'listening' | 'speaking' | 'reading' | 'writing';
  description: string;
  durationMinutes: number;
  date: string;
  notes?: string;
  createdAt: string;
}

interface LogFormData {
  activityType: 'listening' | 'speaking' | 'reading' | 'writing';
  description: string;
  durationMinutes: string;
  date: string;
  notes: string;
}

interface ProgressSummary {
  summary: Array<{
    activityType: string;
    totalMinutes: string;
    sessionCount: string;
  }>;
  totalMinutes: number;
  totalHours: string;
}

const activityTypeOptions = [
  { value: 'listening', label: '🎧 Listening' },
  { value: 'speaking', label: '🗣️ Speaking' },
  { value: 'reading', label: '📖 Reading' },
  { value: 'writing', label: '✍️ Writing' }
];

const activityColors = {
  listening: 'bg-blue-100 text-blue-800',
  speaking: 'bg-green-100 text-green-800',
  reading: 'bg-purple-100 text-purple-800',
  writing: 'bg-orange-100 text-orange-800'
};

export default function ProgressPage() {
  const [logs, setLogs] = useState<ProgressLog[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ProgressLog | null>(null);
  const [dateFilter, setDateFilter] = useState(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    return {
      startDate: format(weekAgo, 'yyyy-MM-dd'),
      endDate: format(today, 'yyyy-MM-dd')
    };
  });
  const [formData, setFormData] = useState<LogFormData>({
    activityType: 'listening',
    description: '',
    durationMinutes: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, [dateFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsResponse, summaryResponse] = await Promise.all([
        api.progress.getLogs(dateFilter),
        api.progress.getSummary(dateFilter)
      ]);

      if (logsResponse?.logs) {
        setLogs(logsResponse.logs);
      }

      if (summaryResponse) {
        setSummary(summaryResponse);
      }
    } catch (error) {
      console.error('Error fetching progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLog = () => {
    setEditingLog(null);
    setFormData({
      activityType: 'listening',
      description: '',
      durationMinutes: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleEditLog = (log: ProgressLog) => {
    setEditingLog(log);
    setFormData({
      activityType: log.activityType,
      description: log.description,
      durationMinutes: log.durationMinutes.toString(),
      date: log.date,
      notes: log.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const logData = {
        ...formData,
        durationMinutes: parseInt(formData.durationMinutes)
      };

      if (editingLog) {
        await api.progress.updateLog(editingLog.id.toString(), logData);
      } else {
          console.log(logData)
        await api.progress.createLog(logData);
      }

      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving log:', error);
    }
  };

  const handleDeleteLog = async (logId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar este registro?')) {
      try {
        await api.progress.deleteLog(logId.toString());
        fetchData();
      } catch (error) {
        console.error('Error deleting log:', error);
      }
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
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
          <h1 className="text-2xl font-bold text-gray-900">Progreso</h1>
          <p className="text-gray-600">Registra y monitorea tu progreso de aprendizaje</p>
        </div>
        <Button onClick={handleCreateLog}>
          <FiPlus className="mr-2 h-4 w-4" />
          Nuevo Registro
        </Button>
      </div>

      {/* Date Filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <Input
            label="Fecha inicio"
            type="date"
            value={dateFilter.startDate}
            onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
          />
          <Input
            label="Fecha fin"
            type="date"
            value={dateFilter.endDate}
            onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
          />
          <Button onClick={fetchData}>
            Filtrar
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <FiTarget className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalHours}h</p>
              </div>
            </div>
          </div>

          {summary.summary.map((item) => (
            <div key={item.activityType} className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <FiTrendingUp className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-sm text-gray-500 capitalize">{item.activityType}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatDuration(parseInt(item.totalMinutes))}
                  </p>
                  <p className="text-xs text-gray-400">{item.sessionCount} sesiones</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress Logs */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Registros de Actividad</h3>
        </div>

        {logs.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No hay registros para el período seleccionado
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {logs.map((log) => (
              <div key={log.id} className="p-6 hover:bg-gray-50 group">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${activityColors[log.activityType]}`}>
                        {activityTypeOptions.find(opt => opt.value === log.activityType)?.label}
                      </span>
                      <span className="text-sm text-gray-500">{format(new Date(log.date), 'dd/MM/yyyy')}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatDuration(log.durationMinutes)}
                      </span>
                    </div>
                    <h4 className="text-base font-medium text-gray-900 mb-1">{log.description}</h4>
                    {log.notes && (
                      <p className="text-sm text-gray-600">{log.notes}</p>
                    )}
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 flex space-x-2 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditLog(log)}
                    >
                      <FiEdit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteLog(log.id)}
                    >
                      <FiTrash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingLog ? 'Editar Registro' : 'Nuevo Registro'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tipo de Actividad"
              value={formData.activityType}
              onChange={(e) => setFormData({ ...formData, activityType: e.target.value as any })}
              options={activityTypeOptions}
            />

            <Input
              label="Fecha"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Input
            label="Descripción"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="ej: Podcast sobre React, Conversación con tutor..."
            required
          />

          <Input
            label="Duración (minutos)"
            type="number"
            value={formData.durationMinutes}
            onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
            min="1"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas (opcional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Comentarios adicionales sobre la sesión..."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {editingLog ? 'Actualizar' : 'Guardar'} Registro
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}