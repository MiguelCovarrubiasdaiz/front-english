'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { FiClock, FiCheckCircle, FiX, FiAward, FiZap, FiTarget } from 'react-icons/fi';

interface VocabularyWord {
  id: number;
  word: string;
  definition: string;
}

interface QuizQuestion {
  word: VocabularyWord;
  options: string[];
  correctAnswer: string;
}

const QUIZ_TIME = 120; // 2 minutes
const QUESTIONS_COUNT = 10;

export default function QuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUIZ_TIME);
  const [quizState, setQuizState] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);

  useEffect(() => {
    if (quizState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quizState === 'playing') {
      finishQuiz();
    }
  }, [timeLeft, quizState]);

  const startQuiz = async () => {
    try {
      setLoading(true);
      const response = await api.vocabulary.getWords({ limit: 50 });

      if (response?.vocabulary && response.vocabulary.length >= QUESTIONS_COUNT) {
        const allWords = response.vocabulary;
        const shuffled = [...allWords].sort(() => Math.random() - 0.5);
        const selectedWords = shuffled.slice(0, QUESTIONS_COUNT);

        const quizQuestions: QuizQuestion[] = selectedWords.map(word => {
          const incorrectOptions = allWords
            .filter(w => w.id !== word.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(w => w.definition);

          const options = [...incorrectOptions, word.definition]
            .sort(() => Math.random() - 0.5);

          return {
            word,
            options,
            correctAnswer: word.definition
          };
        });

        setQuestions(quizQuestions);
        setQuizState('playing');
        setTimeLeft(QUIZ_TIME);
        setScore(0);
        setCurrentQuestion(0);
        setAnswers([]);
      }
    } catch (error) {
      console.error('Error starting quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;

    setSelectedAnswer(answer);
    const isCorrect = answer === questions[currentQuestion].correctAnswer;

    if (isCorrect) {
      setScore(score + 1);
    }

    setAnswers([...answers, isCorrect]);

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        finishQuiz();
      }
    }, 1000);
  };

  const finishQuiz = () => {
    setQuizState('finished');
  };

  const restart = () => {
    setQuizState('ready');
    setTimeLeft(QUIZ_TIME);
    setScore(0);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnswers([]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  // Ready State
  if (quizState === 'ready') {
    return (
      <div className="space-y-8 pb-8">
        {/* Header */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
          <div className="relative">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Quick Quiz ⚡
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Test your vocabulary knowledge</p>
          </div>
        </div>

        {/* Instructions */}
        <div className="max-w-3xl mx-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-white/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 mb-6">
              <FiTarget className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Ready to test yourself?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Answer {QUESTIONS_COUNT} questions in {QUIZ_TIME / 60} minutes
            </p>
          </div>

          {/* Rules */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-6 text-center">
              <FiZap className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{QUESTIONS_COUNT} Questions</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Multiple choice format</p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-2xl p-6 text-center">
              <FiClock className="h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{QUIZ_TIME / 60} Minutes</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Beat the clock!</p>
            </div>

            <div className="bg-pink-50 dark:bg-pink-900/30 rounded-2xl p-6 text-center">
              <FiAward className="h-8 w-8 text-pink-600 dark:text-pink-400 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Score Points</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Each correct = 10 pts</p>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={startQuiz}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  // Finished State
  if (quizState === 'finished') {
    const accuracy = Math.round((score / questions.length) * 100);
    const totalPoints = score * 10;

    return (
      <div className="space-y-8 pb-8">
        {/* Header */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
          <div className="relative">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Quiz Complete! 🎉
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Here are your results</p>
          </div>
        </div>

        {/* Results */}
        <div className="max-w-3xl mx-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-white/20">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
              accuracy >= 80 ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
              accuracy >= 60 ? 'bg-gradient-to-r from-yellow-500 to-orange-600' :
              'bg-gradient-to-r from-red-500 to-pink-600'
            }`}>
              <FiAward className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {accuracy >= 80 ? 'Excellent!' : accuracy >= 60 ? 'Good Job!' : 'Keep Practicing!'}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              You scored {totalPoints} points
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-6 text-center">
              <FiCheckCircle className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{score}/{questions.length}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Correct</p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-2xl p-6 text-center">
              <FiTarget className="h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{accuracy}%</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Accuracy</p>
            </div>

            <div className="bg-pink-50 dark:bg-pink-900/30 rounded-2xl p-6 text-center">
              <FiClock className="h-8 w-8 text-pink-600 dark:text-pink-400 mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{formatTime(QUIZ_TIME - timeLeft)}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Time Taken</p>
            </div>
          </div>

          {/* Restart Button */}
          <button
            onClick={restart}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Playing State
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="space-y-8 pb-8">
      {/* Header with Timer */}
      <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-5" />
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Question {currentQuestion + 1}/{questions.length}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Choose the correct definition</p>
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl ${
            timeLeft < 30 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-blue-100 dark:bg-blue-900/30'
          }`}>
            <FiClock className={`h-6 w-6 ${
              timeLeft < 30 ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'
            }`} />
            <span className={`text-2xl font-bold ${
              timeLeft < 30 ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'
            }`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 via-purple-600 to-pink-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="max-w-3xl mx-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-white/20">
        <div className="text-center mb-8">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide">
            Word
          </p>
          <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            {question.word.word}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-4">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = option === question.correctAnswer;
            const showResult = selectedAnswer !== null;

            let buttonClass = 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:border-blue-500';

            if (showResult) {
              if (isSelected && isCorrect) {
                buttonClass = 'bg-green-100 dark:bg-green-900/30 border-green-500';
              } else if (isSelected && !isCorrect) {
                buttonClass = 'bg-red-100 dark:bg-red-900/30 border-red-500';
              } else if (isCorrect) {
                buttonClass = 'bg-green-100 dark:bg-green-900/30 border-green-500';
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                disabled={selectedAnswer !== null}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all hover:scale-105 disabled:hover:scale-100 ${buttonClass}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-gray-900 dark:text-white font-medium">{option}</p>
                  {showResult && isCorrect && (
                    <FiCheckCircle className="h-6 w-6 text-green-600" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <FiX className="h-6 w-6 text-red-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Score */}
      <div className="text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Current Score: <span className="font-bold text-gray-900 dark:text-white">{score * 10}</span> points
        </p>
      </div>
    </div>
  );
}