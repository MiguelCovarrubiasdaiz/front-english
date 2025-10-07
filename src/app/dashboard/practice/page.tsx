'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FiMic, FiPlay, FiPlus, FiBookOpen, FiClock, FiStar } from 'react-icons/fi';
import { api } from '@/lib/api';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface PracticeTemplate {
  id: number;
  title: string;
  category: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  phrases: string[];
  prompts: string[];
}

interface PracticeSession {
  id: number;
  sessionType: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  prompt?: string;
  response?: string;
  durationMinutes?: number;
  confidenceLevel?: number;
  notes?: string;
  createdAt: string;
}

interface SessionFormData {
  sessionType: 'interview' | 'daily_standup' | 'presentation' | 'conversation';
  prompt: string;
  response: string;
  durationMinutes: string;
  confidenceLevel: string;
  notes: string;
}

const sessionTypeOptions = [
  { value: 'interview', label: '💼 Entrevista Técnica' },
  { value: 'daily_standup', label: '🗣️ Daily Standup' },
  { value: 'presentation', label: '📊 Presentación' },
  { value: 'conversation', label: '💬 Conversación' }
];

const confidenceOptions = [
  { value: '1', label: '⭐ Necesito mucha práctica' },
  { value: '2', label: '⭐⭐ Algo inseguro' },
  { value: '3', label: '⭐⭐⭐ Confianza media' },
  { value: '4', label: '⭐⭐⭐⭐ Bastante confiado' },
  { value: '5', label: '⭐⭐⭐⭐⭐ Muy confiado' }
];

export default function PracticePage() {
  const [templates, setTemplates] = useState<PracticeTemplate[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'templates' | 'sessions'>('templates');
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<any>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<PracticeTemplate | null>(null);
  const [formData, setFormData] = useState<SessionFormData>({
    sessionType: 'daily_standup',
    prompt: '',
    response: '',
    durationMinutes: '',
    confidenceLevel: '3',
    notes: ''
  });

  useEffect(() => {
    fetchTemplates();
    fetchSessions();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await api.practice.getTemplates();
      if (response?.templates) {
        setTemplates(response.templates);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await api.practice.getSessions();
      if (response?.sessions) {
        setSessions(response.sessions);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const handleGetRandomPrompt = async (template: PracticeTemplate) => {
    try {
      const response = await api.practice.getRandomPrompt(template.id.toString());
      if (response) {
        setCurrentPrompt(response);
        setSelectedTemplate(template);
        setIsPromptModalOpen(true);
      }
    } catch (error) {
      console.error('Error getting random prompt:', error);
    }
  };

  const handleStartSession = () => {
    if (currentPrompt) {
      setFormData({
        sessionType: currentPrompt.category,
        prompt: currentPrompt.prompt,
        response: '',
        durationMinutes: '',
        confidenceLevel: '3',
        notes: ''
      });
      setIsPromptModalOpen(false);
      setIsSessionModalOpen(true);
    }
  };

  const handleCreateSession = () => {
    setFormData({
      sessionType: 'daily_standup',
      prompt: '',
      response: '',
      durationMinutes: '',
      confidenceLevel: '3',
      notes: ''
    });
    setIsSessionModalOpen(true);
  };

  const handleSubmitSession = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const sessionData = {
        ...formData,
        durationMinutes: formData.durationMinutes ? parseInt(formData.durationMinutes) : undefined,
        confidenceLevel: parseInt(formData.confidenceLevel)
      };

      await api.practice.createSession(sessionData);
      setIsSessionModalOpen(false);
      fetchSessions();
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'interview': return '💼';
      case 'daily_standup': return '🗣️';
      case 'presentation': return '📊';
      case 'conversation': return '💬';
      default: return '🎯';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'interview': return 'bg-blue-100 text-blue-800';
      case 'daily_standup': return 'bg-green-100 text-green-800';
      case 'presentation': return 'bg-purple-100 text-purple-800';
      case 'conversation': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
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
          <h1 className="text-2xl font-bold text-gray-900">Práctica</h1>
          <p className="text-gray-600">Simula entrevistas, daily standups y conversaciones técnicas</p>
        </div>
        <Button onClick={handleCreateSession}>
          <FiPlus className="mr-2 h-4 w-4" />
          Nueva Sesión
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('templates')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'templates'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FiBookOpen className="inline mr-2 h-4 w-4" />
            Plantillas
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sessions'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FiMic className="inline mr-2 h-4 w-4" />
            Mis Sesiones
          </button>
        </nav>
      </div>

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {templates.map((template) => (
            <div key={template.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{getCategoryIcon(template.category)}</span>
                    <h3 className="text-lg font-semibold text-gray-900">{template.title}</h3>
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(template.category)}`}>
                    {sessionTypeOptions.find(opt => opt.value === template.category)?.label}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Frases comunes:</h4>
                <div className="space-y-1">
                  {template.phrases.slice(0, 3).map((phrase, index) => (
                    <p key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      "{phrase}"
                    </p>
                  ))}
                  {template.phrases.length > 3 && (
                    <p className="text-xs text-gray-500">+{template.phrases.length - 3} frases más</p>
                  )}
                </div>
              </div>

              <Button
                onClick={() => handleGetRandomPrompt(template)}
                className="w-full"
                variant="secondary"
              >
                <FiPlay className="mr-2 h-4 w-4" />
                Obtener Prompt Aleatorio
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <div className="text-center py-12">
              <FiMic className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay sesiones</h3>
              <p className="text-gray-500 mb-4">Comienza practicando con nuestras plantillas</p>
              <Button onClick={() => setActiveTab('templates')}>
                Ver Plantillas
              </Button>
            </div>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(session.sessionType)}`}>
                        {sessionTypeOptions.find(opt => opt.value === session.sessionType)?.label}
                      </span>
                      <span className="text-sm text-gray-500">
                        {format(new Date(session.createdAt), 'dd/MM/yyyy HH:mm')}
                      </span>
                      {session.durationMinutes && (
                        <span className="text-sm text-gray-500 flex items-center">
                          <FiClock className="mr-1 h-3 w-3" />
                          {session.durationMinutes}min
                        </span>
                      )}
                      {session.confidenceLevel && (
                        <span className="text-sm text-gray-500 flex items-center">
                          <FiStar className="mr-1 h-3 w-3" />
                          {session.confidenceLevel}/5
                        </span>
                      )}
                    </div>

                    {session.prompt && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Prompt:</h4>
                        <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
                          {session.prompt}
                        </p>
                      </div>
                    )}

                    {session.response && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Mi respuesta:</h4>
                        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                          {session.response}
                        </p>
                      </div>
                    )}

                    {session.notes && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Notas:</h4>
                        <p className="text-sm text-gray-600">{session.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Random Prompt Modal */}
      <Modal
        isOpen={isPromptModalOpen}
        onClose={() => setIsPromptModalOpen(false)}
        title={`${selectedTemplate?.title} - Prompt Aleatorio`}
        size="lg"
      >
        {currentPrompt && (
          <div className="space-y-6">
            <div className="bg-blue-50 p-6 rounded-lg text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tu desafío:</h3>
              <p className="text-gray-700 text-lg">{currentPrompt.prompt}</p>
            </div>

            {currentPrompt.phrases && currentPrompt.phrases.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Frases útiles para esta práctica:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {currentPrompt.phrases.map((phrase: string, index: number) => (
                    <div key={index} className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                      "{phrase}"
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={() => setIsPromptModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleStartSession}>
                <FiMic className="mr-2 h-4 w-4" />
                Comenzar Práctica
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Session Modal */}
      <Modal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        title="Nueva Sesión de Práctica"
        size="xl"
      >
        <form onSubmit={handleSubmitSession} className="space-y-4">
          <Select
            label="Tipo de Sesión"
            value={formData.sessionType}
            onChange={(e) => setFormData({ ...formData, sessionType: e.target.value as any })}
            options={sessionTypeOptions}
          />

          {formData.prompt && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prompt
              </label>
              <div className="bg-blue-50 p-3 rounded text-sm text-gray-700">
                {formData.prompt}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mi respuesta en inglés
            </label>
            <textarea
              value={formData.response}
              onChange={(e) => setFormData({ ...formData, response: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={8}
              placeholder="Escribe tu respuesta en inglés aquí..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duración (minutos)"
              type="number"
              value={formData.durationMinutes}
              onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
              min="1"
            />

            <Select
              label="Nivel de Confianza"
              value={formData.confidenceLevel}
              onChange={(e) => setFormData({ ...formData, confidenceLevel: e.target.value })}
              options={confidenceOptions}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas (opcional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Reflexiones sobre la práctica, dificultades encontradas, etc."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsSessionModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              Guardar Sesión
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}