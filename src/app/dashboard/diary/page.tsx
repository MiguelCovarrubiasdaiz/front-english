'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiDownload, FiBook } from 'react-icons/fi';
import { api } from '@/lib/api';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface DiaryEntry {
  id: number;
  title?: string;
  content: string;
  entryDate: string;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

interface EntryFormData {
  title: string;
  content: string;
  entryDate: string;
}

export default function DiaryPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: ''
  });
  const [formData, setFormData] = useState<EntryFormData>({
    title: '',
    content: '',
    entryDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const params: any = {};

      if (searchTerm) params.search = searchTerm;
      if (dateFilter.startDate) params.startDate = dateFilter.startDate;
      if (dateFilter.endDate) params.endDate = dateFilter.endDate;

      const response = await api.diary.getEntries(params);
      if (response?.entries) {
        setEntries(response.entries);
      }
    } catch (error) {
      console.error('Error fetching diary entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEntry = () => {
    setEditingEntry(null);
    setFormData({
      title: '',
      content: '',
      entryDate: format(new Date(), 'yyyy-MM-dd')
    });
    setIsModalOpen(true);
  };

  const handleEditEntry = (entry: DiaryEntry) => {
    setEditingEntry(entry);
    setFormData({
      title: entry.title || '',
      content: entry.content,
      entryDate: entry.entryDate
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingEntry) {
        await api.diary.updateEntry(editingEntry.id.toString(), formData);
      } else {
        await api.diary.createEntry(formData);
      }

      setIsModalOpen(false);
      fetchEntries();
    } catch (error) {
      console.error('Error saving diary entry:', error);
    }
  };

  const handleDeleteEntry = async (entryId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta entrada?')) {
      try {
        await api.diary.deleteEntry(entryId.toString());
        fetchEntries();
      } catch (error) {
        console.error('Error deleting diary entry:', error);
      }
    }
  };

  const handleExportPDF = async () => {
    try {
      const params: any = {};
      if (dateFilter.startDate) params.startDate = dateFilter.startDate;
      if (dateFilter.endDate) params.endDate = dateFilter.endDate;

      const response = await api.diary.exportToPdf(params);

      if (response?.entries) {
        // Create a simple HTML content for PDF
        const htmlContent = generatePDFContent(response.entries);

        // Open in new window for printing/saving as PDF
        const newWindow = window.open('', '_blank');
        if (newWindow) {
          newWindow.document.write(htmlContent);
          newWindow.document.close();
          newWindow.print();
        }
      }
    } catch (error) {
      console.error('Error exporting diary:', error);
    }
  };

  const generatePDFContent = (entries: any[]) => {
    const content = entries.map(entry => `
      <div style="margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid #eee;">
        <h2 style="color: #333; margin-bottom: 0.5rem;">${entry.title || `Entrada del ${entry.date}`}</h2>
        <p style="color: #666; font-size: 0.9rem; margin-bottom: 1rem;">Fecha: ${entry.date} | Palabras: ${entry.wordCount}</p>
        <div style="line-height: 1.6; color: #333;">${entry.content.replace(/\n/g, '<br>')}</div>
      </div>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Diario en Inglés</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; }
            h1 { color: #2563eb; text-align: center; margin-bottom: 2rem; }
            @media print { body { margin: 0; padding: 1rem; } }
          </style>
        </head>
        <body>
          <h1>Mi Diario en Inglés</h1>
          ${content}
        </body>
      </html>
    `;
  };

  const filteredEntries = entries.filter(entry => {
    if (searchTerm) {
      return entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
             (entry.title && entry.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return true;
  });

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
          <h1 className="text-2xl font-bold text-gray-900">Diario en Inglés</h1>
          <p className="text-gray-600">Escribe diariamente para mejorar tu expresión escrita</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handleExportPDF}>
            <FiDownload className="mr-2 h-4 w-4" />
            Exportar PDF
          </Button>
          <Button onClick={handleCreateEntry}>
            <FiPlus className="mr-2 h-4 w-4" />
            Nueva Entrada
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar en entradas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Input
            label="Desde"
            type="date"
            value={dateFilter.startDate}
            onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
          />

          <Input
            label="Hasta"
            type="date"
            value={dateFilter.endDate}
            onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
          />

          <div className="flex items-end">
            <Button onClick={fetchEntries} className="w-full">
              Filtrar
            </Button>
          </div>
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.map((entry) => (
          <div key={entry.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {entry.title || `Entrada del ${format(new Date(entry.entryDate), 'dd/MM/yyyy')}`}
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>📅 {format(new Date(entry.entryDate), 'dd/MM/yyyy')}</span>
                  <span>📝 {entry.wordCount} palabras</span>
                  <span>🕐 {format(new Date(entry.updatedAt), 'HH:mm')}</span>
                </div>
              </div>

              <div className="opacity-0 group-hover:opacity-100 flex space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditEntry(entry)}
                >
                  <FiEdit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteEntry(entry.id)}
                >
                  <FiTrash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>

            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 line-clamp-3">
                {entry.content.length > 200
                  ? `${entry.content.substring(0, 200)}...`
                  : entry.content
                }
              </p>
            </div>

            {entry.content.length > 200 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditEntry(entry)}
                className="mt-2"
              >
                Leer más →
              </Button>
            )}
          </div>
        ))}
      </div>

      {filteredEntries.length === 0 && (
        <div className="text-center py-12">
          <FiBook className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay entradas</h3>
          <p className="text-gray-500 mb-4">Comienza escribiendo tu primera entrada en inglés</p>
          <Button onClick={handleCreateEntry}>
            <FiPlus className="mr-2 h-4 w-4" />
            Escribir primera entrada
          </Button>
        </div>
      )}

      {/* Entry Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEntry ? 'Editar Entrada' : 'Nueva Entrada'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Título (opcional)"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="ej: My thoughts about React..."
            />

            <Input
              label="Fecha"
              type="date"
              value={formData.entryDate}
              onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Contenido
              </label>
              <span className="text-xs text-gray-500">
                {formData.content.split(/\s+/).filter(word => word.length > 0).length} palabras
              </span>
            </div>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={12}
              placeholder="Write your thoughts in English here... Try to write at least 5-10 lines daily."
              required
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Tips para escribir:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Escribe sobre tu día de trabajo en tecnología</li>
              <li>• Describe problemas técnicos que resolviste</li>
              <li>• Explica conceptos que aprendiste</li>
              <li>• Usa vocabulario técnico que hayas estudiado</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {editingEntry ? 'Actualizar' : 'Guardar'} Entrada
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}