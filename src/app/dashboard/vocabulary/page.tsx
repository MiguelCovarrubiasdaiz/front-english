'use client';

import { useState, useEffect } from 'react';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiBook, FiRefreshCw, FiCalendar } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import { api } from '@/lib/api';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface VocabularyWord {
  id: number;
  word: string;
  definition: string;
  definitionEnglish?: string;
  context?: string;
  exampleSentenceEnglish?: string;
  exampleSentenceSpanish?: string;
  difficultyLevel: number;
  timesReviewed: number;
  nextReviewDate?: string;
  isMastered: boolean;
  createdAt: string;
}

interface WordFormData {
  word: string;
  definition: string;
  definitionEnglish: string;
  exampleSentenceEnglish: string;
  exampleSentenceSpanish: string;
  difficultyLevel: string;
}

const difficultyOptions = [
  { value: '1', label: 'Muy Fácil' },
  { value: '2', label: 'Fácil' },
  { value: '3', label: 'Medio' },
  { value: '4', label: 'Difícil' },
  { value: '5', label: 'Muy Difícil' }
];

const confidenceOptions = [
  { value: '1', label: '😰 No lo sabía' },
  { value: '2', label: '🤔 Dudé mucho' },
  { value: '3', label: '😐 Lo recordé' },
  { value: '4', label: '😊 Fácil' },
  { value: '5', label: '🎯 Perfecto' }
];

export default function VocabularyPage() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [reviewWords, setReviewWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWordModalOpen, setIsWordModalOpen] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [editingWord, setEditingWord] = useState<VocabularyWord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState<WordFormData>({
    word: '',
    definition: '',
    definitionEnglish: '',
    exampleSentenceEnglish: '',
    exampleSentenceSpanish: '',
    difficultyLevel: '3'
  });

  useEffect(() => {
    fetchWords();
    fetchReviewWords();
  }, []);

  const fetchWords = async () => {
    try {
      setLoading(true);
      const params: any = {};

      if (searchTerm) params.search = searchTerm;
      if (filter === 'mastered') params.isMastered = 'true';
      if (filter === 'learning') params.isMastered = 'false';
      if (filter === 'review') params.needsReview = 'true';

      const response = await api.vocabulary.getWords(params);
      if (response?.vocabulary) {
        setWords(response.vocabulary);
      }
    } catch (error) {
      console.error('Error fetching words:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviewWords = async () => {
    try {
      const response = await api.vocabulary.getReviewWords(10);
      if (response?.vocabulary) {
        setReviewWords(response.vocabulary);
      }
    } catch (error) {
      console.error('Error fetching review words:', error);
    }
  };

  const handleCreateWord = () => {
    setEditingWord(null);
    setFormData({
      word: '',
      definition: '',
      definitionEnglish: '',
      exampleSentenceEnglish: '',
      exampleSentenceSpanish: '',
      difficultyLevel: '3'
    });
    setIsWordModalOpen(true);
  };

  const handleEditWord = (word: VocabularyWord) => {
    setEditingWord(word);
    setFormData({
      word: word.word,
      definition: word.definition,
      definitionEnglish: word.definitionEnglish || '',
      exampleSentenceEnglish: word.exampleSentenceEnglish || '',
      exampleSentenceSpanish: word.exampleSentenceSpanish || '',
      difficultyLevel: word.difficultyLevel.toString()
    });
    setIsWordModalOpen(true);
  };

  const handleSubmitWord = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const wordData = {
        ...formData,
        difficultyLevel: parseInt(formData.difficultyLevel)
      };

      if (editingWord) {
        await api.vocabulary.updateWord(editingWord.id.toString(), wordData);
      } else {
        await api.vocabulary.createWord(wordData);
      }

      setIsWordModalOpen(false);
      fetchWords();
    } catch (error) {
      console.error('Error saving word:', error);
    }
  };

  const handleDeleteWord = async (wordId: number) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta palabra?')) {
      try {
        await api.vocabulary.deleteWord(wordId.toString());
        fetchWords();
      } catch (error) {
        console.error('Error deleting word:', error);
      }
    }
  };

  const handleStartReview = () => {
    if (reviewWords.length === 0) {
      alert('No hay palabras para repasar en este momento');
      return;
    }
    setIsReviewMode(true);
    setCurrentReviewIndex(0);
    setShowAnswer(false);
  };

  const handleReviewAnswer = async (confidence: number) => {
    try {
      const currentWord = reviewWords[currentReviewIndex];
      await api.vocabulary.reviewWord(currentWord.id.toString(), confidence);

      if (currentReviewIndex < reviewWords.length - 1) {
        setCurrentReviewIndex(currentReviewIndex + 1);
        setShowAnswer(false);
      } else {
        setIsReviewMode(false);
        alert('¡Sesión de repaso completada!');
        fetchWords();
        fetchReviewWords();
      }
    } catch (error) {
      console.error('Error reviewing word:', error);
    }
  };

  const filteredWords = words.filter(word => {
    if (searchTerm) {
      return word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
             word.definition.toLowerCase().includes(searchTerm.toLowerCase());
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
    <div className="space-y-8">
      {/* Header with gradient */}
      <div className="relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-gray-700/20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Vocabulario
            </h1>
            <p className="text-gray-600 dark:text-gray-300">Gestiona tu vocabulario técnico con sistema de repaso espaciado</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {reviewWords.length > 0 && (
              <button
                onClick={handleStartReview}
                className="group relative px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
                <div className="relative flex items-center gap-2">
                  <FiRefreshCw className="h-5 w-5" />
                  Repasar ({reviewWords.length})
                </div>
              </button>
            )}
            <button
              onClick={handleCreateWord}
              className="group relative px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
              <div className="relative flex items-center gap-2">
                <FiPlus className="h-5 w-5" />
                Nueva Palabra
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 dark:border-gray-700/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar palabras..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-purple-600 focus:ring-0 transition-colors placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-purple-600 focus:ring-0 transition-colors"
          >
            <option value="all">Todas</option>
            <option value="learning">Aprendiendo</option>
            <option value="mastered">Dominadas</option>
            <option value="review">Para repasar</option>
          </select>

          <button
            onClick={fetchWords}
            className="px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Filtrar
          </button>
        </div>
      </div>

      {/* Words Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWords.map((word) => (
          <div key={word.id} className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 dark:border-gray-700/20 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300">
            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300" />

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
                    {word.word}
                  </h3>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg shadow-sm">
                      {Array.from({ length: word.difficultyLevel }).map((_, i) => (
                        <AiFillStar key={i} className="text-white w-3 h-3" />
                      ))}
                    </div>
                    {word.isMastered && (
                      <span className="text-xs px-3 py-1.5 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-lg shadow-sm font-medium">
                        ✅ Dominada
                      </span>
                    )}
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex gap-2 transition-opacity duration-200">
                  <button
                    onClick={() => handleEditWord(word)}
                    className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/60 transition-colors"
                  >
                    <FiEdit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteWord(word.id)}
                    className="p-2 rounded-lg bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">{word.definition}</p>

              {(word.exampleSentenceEnglish || word.exampleSentenceSpanish) && (
                <div className="space-y-3 mb-4">
                  {word.exampleSentenceEnglish && (
                    <div className="relative overflow-hidden bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-xl border-l-4 border-blue-500">
                      <strong className="text-blue-700 dark:text-blue-400 font-semibold">🇬🇧 English:</strong>
                      <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm leading-relaxed">{word.exampleSentenceEnglish}</p>
                    </div>
                  )}
                  {word.exampleSentenceSpanish && (
                    <div className="relative overflow-hidden bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl border-l-4 border-green-500">
                      <strong className="text-green-700 dark:text-green-400 font-semibold">🇪🇸 Español:</strong>
                      <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm leading-relaxed">{word.exampleSentenceSpanish}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
                <span className="flex items-center gap-1">
                  <FiRefreshCw className="h-3 w-3" />
                  {word.timesReviewed} veces
                </span>
                {word.nextReviewDate && !word.isMastered && (
                  <span className="flex items-center gap-1">
                    <FiCalendar className="h-3 w-3" />
                    {new Date(word.nextReviewDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredWords.length === 0 && (
        <div className="text-center py-12">
          <FiBook className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay palabras</h3>
          <p className="text-gray-500 dark:text-gray-400">Comienza agregando tu primera palabra de vocabulario</p>
        </div>
      )}

      {/* Word Modal */}
      <Modal
        isOpen={isWordModalOpen}
        onClose={() => setIsWordModalOpen(false)}
        title={editingWord ? 'Editar Palabra' : 'Nueva Palabra'}
        size="md"
      >
        <form onSubmit={handleSubmitWord} className="space-y-4">
          <Input
            label="Palabra"
            value={formData.word}
            onChange={(e) => setFormData({ ...formData, word: e.target.value })}
            placeholder="ej: asynchronous"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Definición en Español
            </label>
            <textarea
              value={formData.definition}
              onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500"
              rows={2}
              placeholder="Explicación del significado en español..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Definición en Inglés (opcional)
            </label>
            <textarea
              value={formData.definitionEnglish}
              onChange={(e) => setFormData({ ...formData, definitionEnglish: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500"
              rows={2}
              placeholder="Definition in English..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Frase de ejemplo en inglés (opcional)
            </label>
            <textarea
              value={formData.exampleSentenceEnglish}
              onChange={(e) => setFormData({ ...formData, exampleSentenceEnglish: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500"
              rows={2}
              placeholder="ej: The function runs asynchronously in the background..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Frase de ejemplo en español (opcional)
            </label>
            <textarea
              value={formData.exampleSentenceSpanish}
              onChange={(e) => setFormData({ ...formData, exampleSentenceSpanish: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500"
              rows={2}
              placeholder="ej: La función se ejecuta de forma asíncrona en segundo plano..."
            />
          </div>

          <Select
            label="Nivel de Dificultad"
            value={formData.difficultyLevel}
            onChange={(e) => setFormData({ ...formData, difficultyLevel: e.target.value })}
            options={difficultyOptions}
          />

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsWordModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {editingWord ? 'Actualizar' : 'Agregar'} Palabra
            </Button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={isReviewMode}
        onClose={() => setIsReviewMode(false)}
        title={`Repaso ${currentReviewIndex + 1}/${reviewWords.length}`}
        size="lg"
      >
        {reviewWords[currentReviewIndex] && (
          <div className="text-center space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-8 rounded-lg">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                {reviewWords[currentReviewIndex].word}
              </h2>

              {!showAnswer ? (
                <Button onClick={() => setShowAnswer(true)}>
                  Ver Definición
                </Button>
              ) : (
                <div className="space-y-4">
                  <p className="text-lg text-gray-700 dark:text-gray-300">
                    {reviewWords[currentReviewIndex].definition}
                  </p>

                  {(reviewWords[currentReviewIndex].exampleSentenceEnglish || reviewWords[currentReviewIndex].exampleSentenceSpanish) && (
                    <div className="space-y-3">
                      {reviewWords[currentReviewIndex].exampleSentenceEnglish && (
                        <div className="bg-white dark:bg-gray-700 p-4 rounded border-l-4 border-blue-500 text-left">
                          <strong className="text-blue-900 dark:text-blue-400">🇬🇧 English:</strong>
                          <p className="text-gray-700 dark:text-gray-300 mt-1">{reviewWords[currentReviewIndex].exampleSentenceEnglish}</p>
                        </div>
                      )}
                      {reviewWords[currentReviewIndex].exampleSentenceSpanish && (
                        <div className="bg-white dark:bg-gray-700 p-4 rounded border-l-4 border-green-500 text-left">
                          <strong className="text-green-900 dark:text-green-400">🇪🇸 Español:</strong>
                          <p className="text-gray-700 dark:text-gray-300 mt-1">{reviewWords[currentReviewIndex].exampleSentenceSpanish}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">¿Qué tan bien la recordaste?</p>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                      {confidenceOptions.map((option) => (
                        <Button
                          key={option.value}
                          variant="secondary"
                          onClick={() => handleReviewAnswer(parseInt(option.value))}
                          className="text-xs"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}