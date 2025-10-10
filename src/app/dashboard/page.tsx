'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import {
  FiTarget,
  FiBook,
  FiEdit3,
  FiMic,
  FiTrendingUp,
  FiHeadphones,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiAward,
  FiZap
} from 'react-icons/fi';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';

interface DashboardStats {
  weeklyProgress: {
    current: number;
    goal: number;
    percentage: string;
    breakdown: Array<{
      activityType: string;
      totalMinutes: string;
    }>;
  };
  vocabulary: {
    total: string;
    mastered: string;
    needsReview: string;
  };
  thisWeek: {
    diaryEntries: number;
    practiceSessions: number;
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStreak, setCurrentStreak] = useState(7);
  const [longestStreak, setLongestStreak] = useState(15);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.stats.getDashboard();
      if (response) {
        setStats(response);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate mock heat map data (último 12 semanas)
  const generateHeatmapData = () => {
    const weeks = [];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
      const weekStart = subDays(today, i * 7);
      const days = [];

      for (let j = 0; j < 7; j++) {
        const day = subDays(weekStart, j);
        // Mock activity level (0-4)
        const activity = Math.floor(Math.random() * 5);
        days.push({
          date: day,
          activity: activity
        });
      }

      weeks.push(days);
    }

    return weeks;
  };

  const heatmapData = generateHeatmapData();

  const getActivityColor = (level: number) => {
    switch (level) {
      case 0: return 'bg-gray-100 dark:bg-gray-800';
      case 1: return 'bg-green-200 dark:bg-green-900';
      case 2: return 'bg-green-400 dark:bg-green-700';
      case 3: return 'bg-green-600 dark:bg-green-600';
      case 4: return 'bg-green-800 dark:bg-green-500';
      default: return 'bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const progressPercentage = stats?.weeklyProgress.percentage || '0';
  const currentHours = ((stats?.weeklyProgress.current || 0) / 60).toFixed(1);
  const goalHours = ((stats?.weeklyProgress.goal || 0) / 60).toFixed(1);

  return (
    <div className="space-y-8 pb-8">
      {/* Header with Gradient */}
      <div className="relative overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-10" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Welcome Back! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Here's your learning dashboard</p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">{format(new Date(), 'EEEE, MMMM dd')}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{format(new Date(), 'HH:mm')}</p>
          </div>
        </div>
      </div>

      {/* Today's Summary - NEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Streak Card */}
        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 shadow-xl text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
              <FiZap className="h-8 w-8" />
            </div>
            <span className="text-xs font-semibold bg-white/20 px-3 py-1 rounded-full">
              Current
            </span>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Learning Streak 🔥</p>
            <p className="text-5xl font-bold mb-2">{currentStreak}</p>
            <p className="text-xs opacity-75">
              Longest: {longestStreak} days
            </p>
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-xl">
              <FiCheckCircle className="h-7 w-7 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Today</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Reviews Due</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{stats?.vocabulary.needsReview || 0}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Let's review them now!
            </p>
          </div>
        </div>

        {/* Study Time Today */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-xl">
              <FiClock className="h-7 w-7 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">Today</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Study Time</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {(Math.random() * 3).toFixed(1)}h
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Great progress today!
            </p>
          </div>
        </div>
      </div>

      {/* Activity Heatmap - NEW */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiCalendar className="h-5 w-5 text-blue-600" />
              Activity Overview
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Last 12 weeks</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span>Less</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(level => (
                <div key={level} className={`w-3 h-3 rounded ${getActivityColor(level)}`} />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="inline-flex gap-1">
            {heatmapData.map((week, i) => (
              <div key={i} className="flex flex-col gap-1">
                {week.map((day, j) => (
                  <div
                    key={j}
                    className={`w-4 h-4 rounded-sm ${getActivityColor(day.activity)} transition-all hover:ring-2 hover:ring-blue-500 cursor-pointer`}
                    title={format(day.date, 'MMM dd, yyyy')}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Goal Progress */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl border border-white/20">
        <div className="flex items-center mb-6">
          <div className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-xl">
            <FiTarget className="h-8 w-8 text-white" />
          </div>
          <div className="ml-5 flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Weekly Goal Progress</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Keep up the great work!</p>
          </div>
          {parseFloat(progressPercentage) >= 100 && (
            <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-4 py-2 rounded-full">
              <FiAward className="h-5 w-5" />
              <span className="text-sm font-semibold">Goal Achieved!</span>
            </div>
          )}
        </div>

        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {progressPercentage}%
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{currentHours}h of {goalHours}h completed</p>
          </div>
        </div>

        <div className="relative">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 via-purple-600 to-pink-600 h-4 rounded-full transition-all duration-500 ease-out shadow-lg relative overflow-hidden"
              style={{ width: `${Math.min(parseFloat(progressPercentage), 100)}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Vocabulary Stats */}
        <div className="group bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-white/20 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <FiBook className="h-7 w-7 text-white" />
              </div>
              <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                {stats?.vocabulary.mastered || 0} mastered
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Vocabulary</p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{stats?.vocabulary.total || 0}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {stats?.vocabulary.needsReview || 0} words need review
              </p>
            </div>
          </div>
        </div>

        {/* Diary Entries */}
        <div className="group bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-white/20 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <FiEdit3 className="h-7 w-7 text-white" />
              </div>
              <span className="text-purple-600 dark:text-purple-400 text-xs font-semibold">This week</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Diary Entries</p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{stats?.thisWeek.diaryEntries || 0}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Keep writing to improve!
              </p>
            </div>
          </div>
        </div>

        {/* Practice Sessions */}
        <div className="group bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-white/20 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <FiMic className="h-7 w-7 text-white" />
              </div>
              <span className="text-orange-600 dark:text-orange-400 text-xs font-semibold">This week</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Practice Sessions</p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{stats?.thisWeek.practiceSessions || 0}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Practice makes perfect!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Breakdown */}
      {stats?.weeklyProgress.breakdown && stats.weeklyProgress.breakdown.length > 0 && (
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-xl rounded-2xl border border-white/20 p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <FiTrendingUp className="mr-3 h-6 w-6 text-blue-600" />
            This Week's Activity Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.weeklyProgress.breakdown.map((activity) => {
              const minutes = parseInt(activity.totalMinutes);
              const hours = (minutes / 60).toFixed(1);
              const activityIcons: Record<string, any> = {
                listening: <FiHeadphones className="h-5 w-5" />,
                speaking: <FiMic className="h-5 w-5" />,
                reading: <FiBook className="h-5 w-5" />,
                writing: <FiEdit3 className="h-5 w-5" />
              };
              const activityColors: Record<string, string> = {
                listening: 'bg-gradient-to-r from-blue-500 to-cyan-500',
                speaking: 'bg-gradient-to-r from-green-500 to-emerald-500',
                reading: 'bg-gradient-to-r from-purple-500 to-pink-500',
                writing: 'bg-gradient-to-r from-orange-500 to-red-500'
              };
              return (
                <div key={activity.activityType} className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all hover:scale-105">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${activityColors[activity.activityType] || 'bg-gray-500'} text-white`}>
                      {activityIcons[activity.activityType]}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white capitalize">
                      {activity.activityType}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{hours}h</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{minutes}min</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}