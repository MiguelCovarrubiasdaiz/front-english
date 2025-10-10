'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiRotateCw, FiCheck, FiX } from 'react-icons/fi';

interface FlashcardProps {
  word: string;
  definition: string;
  definitionEnglish?: string;
  exampleEnglish?: string;
  exampleSpanish?: string;
  onCorrect: () => void;
  onIncorrect: () => void;
  onFlip?: () => void;
}

export default function Flashcard({
  word,
  definition,
  definitionEnglish,
  exampleEnglish,
  exampleSpanish,
  onCorrect,
  onIncorrect,
  onFlip
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    onFlip?.();
  };

  const handleCorrect = () => {
    onCorrect();
    setIsFlipped(false);
  };

  const handleIncorrect = () => {
    onIncorrect();
    setIsFlipped(false);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto" style={{ perspective: '1000px' }}>
      <motion.div
        className="relative w-full h-[400px] cursor-pointer"
        onClick={handleFlip}
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front of card */}
        <div
          className="absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-1 shadow-2xl"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="h-full w-full rounded-3xl bg-white dark:bg-gray-900 p-8 flex flex-col items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide">
                Word
              </p>
              <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
                {word}
              </h2>
              <div className="flex items-center justify-center gap-2 text-gray-400 dark:text-gray-500">
                <FiRotateCw className="h-5 w-5" />
                <span className="text-sm">Click to reveal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div
          className="absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 p-1 shadow-2xl"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="h-full w-full rounded-3xl bg-white dark:bg-gray-900 p-8 flex flex-col justify-between overflow-y-auto">
            <div className="flex-1 flex flex-col justify-center space-y-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide text-center">
                Definition
              </p>

              {/* Definitions */}
              <div className="space-y-3">
                {definitionEnglish && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 p-5 rounded-xl border-l-4 border-blue-500">
                    <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
                      🇬🇧 English Definition:
                    </p>
                    <p className="text-gray-800 dark:text-gray-200 text-lg font-medium leading-relaxed">
                      {definitionEnglish}
                    </p>
                  </div>
                )}

                {definition && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 p-5 rounded-xl border-l-4 border-green-500">
                    <p className="text-sm font-semibold text-green-900 dark:text-green-300 mb-2">
                      🇪🇸 Definición en Español:
                    </p>
                    <p className="text-gray-800 dark:text-gray-200 text-lg font-medium leading-relaxed">
                      {definition}
                    </p>
                  </div>
                )}
              </div>

              {/* Examples */}
              {(exampleEnglish || exampleSpanish) && (
                <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide text-center">
                    Examples
                  </p>
                  {exampleEnglish && (
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl">
                      <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
                        🇬🇧 Example:
                      </p>
                      <p className="text-gray-700 dark:text-gray-300 text-sm italic">
                        "{exampleEnglish}"
                      </p>
                    </div>
                  )}
                  {exampleSpanish && (
                    <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-xl">
                      <p className="text-sm font-semibold text-green-900 dark:text-green-300 mb-2">
                        🇪🇸 Ejemplo:
                      </p>
                      <p className="text-gray-700 dark:text-gray-300 text-sm italic">
                        "{exampleSpanish}"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-gray-400 dark:text-gray-500 mt-4">
              <FiRotateCw className="h-4 w-4" />
              <span className="text-xs">Click to flip back</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Action buttons */}
      {isFlipped && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4 mt-6 justify-center"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleIncorrect();
            }}
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            <FiX className="h-6 w-6" />
            <span>Didn't Know</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCorrect();
            }}
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            <FiCheck className="h-6 w-6" />
            <span>Got It!</span>
          </button>
        </motion.div>
      )}
    </div>
  );
}