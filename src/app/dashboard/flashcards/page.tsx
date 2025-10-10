'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Flashcard from '@/components/features/Flashcard';
import { FiCheckCircle, FiX, FiRotateCw, FiAward } from 'react-icons/fi';

interface VocabularyWord {
  id: number;
  word: string;
  definition: string;
  definitionEnglish?: string;
  exampleSentenceEnglish?: string;
  exampleSentenceSpanish?: string;
}

export default function FlashcardsPage() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [sessionComplete, setSessionComplete] = useState(false);

  useEffect(() => {
    fetchWords();
  }, []);

  const fetchWords = async () => {
    try {
      setLoading(true);
      const response = await api.vocabulary.getWords({ limit: 20 });
      if (response?.vocabulary) {
        // Shuffle the words
        const shuffled = [...response.vocabulary].sort(() => Math.random() - 0.5);
        setWords(shuffled.slice(0, 10)); // Take first 10
      }
    } catch (error) {
      console.error('Error fetching words:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCorrect = () => {
    setCorrect(prev => prev + 1);
    nextCard();
  };

  const handleIncorrect = () => {
    setIncorrect(prev => prev + 1);
    nextCard();
  };

  const nextCard = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setSessionComplete(true);
    }
  };

  const restart = () => {
    setCurrentIndex(0);
    setCorrect(0);
    setIncorrect(0);
    setSessionComplete(false);
    fetchWords();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-12">
        <FiX className="mx-auto h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No vocabulary words found
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Add some words to your vocabulary first!
        </p>
      </div>
    );
  }

  if (sessionComplete) {
    const accuracy = Math.round((correct / (correct + incorrect)) * 100);

    return (
      <div className="space-y-8 pb-8">
        {/* Header */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
          <div className="relative">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Flashcards Study 🃏
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Session Complete!</p>
          </div>
        </div>

        {/* Results Card */}
        <div className="max-w-2xl mx-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-white/20 text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 mb-6">
              <FiAward className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Great Job!
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              You completed {words.length} flashcards
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-green-50 dark:bg-green-900/30 rounded-2xl p-6">
              <FiCheckCircle className="h-8 w-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{correct}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Correct</p>
            </div>

            <div className="bg-red-50 dark:bg-red-900/30 rounded-2xl p-6">
              <FiX className="h-8 w-8 text-red-600 dark:text-red-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{incorrect}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Incorrect</p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-6">
              <FiAward className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{accuracy}%</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Accuracy</p>
            </div>
          </div>

          {/* Actions */}
          <button
            onClick={restart}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            <FiRotateCw className="h-5 w-5" />
            Study Again
          </button>
        </div>
      </div>
    );
  }

  const currentWord = words[currentIndex];
  const progress = ((currentIndex + 1) / words.length) * 100;

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Flashcards Study 🃏
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Card {currentIndex + 1} of {words.length}
            </p>
          </div>

          {/* Live Stats */}
          <div className="flex gap-4">
            <div className="text-center">
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                <FiCheckCircle className="h-5 w-5" />
                <span className="text-2xl font-bold">{correct}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Correct</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <FiX className="h-5 w-5" />
                <span className="text-2xl font-bold">{incorrect}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Incorrect</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 via-purple-600 to-pink-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <Flashcard
        word={currentWord.word}
        definition={currentWord.definition}
        definitionEnglish={currentWord.definitionEnglish}
        exampleEnglish={currentWord.exampleSentenceEnglish}
        exampleSpanish={currentWord.exampleSentenceSpanish}
        onCorrect={handleCorrect}
        onIncorrect={handleIncorrect}
      />

      {/* Hint */}
      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Click the card to flip and reveal the answer</p>
      </div>
    </div>
  );
}