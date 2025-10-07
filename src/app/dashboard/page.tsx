'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { FiTarget, FiBook, FiEdit3, FiMic, FiTrendingUp, FiHeadphones } from 'react-icons/fi';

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
    <div className="space-y-6 pb-8">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-xl p-6 md:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome Back!</h1>
            <p className="text-blue-100 text-sm md:text-base">Track your English learning journey</p>
          </div>
          <div className="mt-4 md:mt-0">
            <FiTrendingUp className="h-12 w-12 md:h-16 md:w-16 text-blue-200 opacity-80" />
          </div>
        </div>
      </div>

      {/* Weekly Progress - Large Card */}
      <div className="bg-gradient-to-br from-white to-blue-50 overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300 rounded-2xl border border-blue-100">
        <div className="p-6 md:p-8">
          <div className="flex items-center mb-6">
            <div className="flex-shrink-0 bg-blue-100 p-4 rounded-xl">
              <FiTarget className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-5 flex-1">
              <h3 className="text-lg font-semibold text-gray-800">Weekly Goal Progress</h3>
              <p className="text-sm text-gray-600">Keep up the great work!</p>
            </div>
          </div>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-4xl font-bold text-gray-900">{progressPercentage}%</p>
              <p className="text-sm text-gray-600 mt-1">{currentHours}h of {goalHours}h completed</p>
            </div>
            {parseFloat(progressPercentage) >= 100 && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                Goal Achieved! 🎉
              </span>
            )}
          </div>
          <div className="relative">
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-4 rounded-full transition-all duration-500 ease-out shadow-lg"
                style={{ width: `${Math.min(parseFloat(progressPercentage), 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid - Modern Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Vocabulary Stats */}
        <div className="bg-gradient-to-br from-white to-green-50 overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-green-100 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-xl">
                <FiBook className="h-7 w-7 text-green-600" />
              </div>
              <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                {stats?.vocabulary.mastered || 0} mastered
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Vocabulary</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats?.vocabulary.total || 0}</p>
              <p className="text-xs text-gray-500">
                {stats?.vocabulary.needsReview || 0} words need review
              </p>
            </div>
          </div>
        </div>

        {/* Diary Entries */}
        <div className="bg-gradient-to-br from-white to-purple-50 overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-purple-100 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-purple-100 p-3 rounded-xl">
                <FiEdit3 className="h-7 w-7 text-purple-600" />
              </div>
              <span className="text-purple-600 text-xs font-semibold">This week</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Diary Entries</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats?.thisWeek.diaryEntries || 0}</p>
              <p className="text-xs text-gray-500">
                Keep writing to improve!
              </p>
            </div>
          </div>
        </div>

        {/* Practice Sessions */}
        <div className="bg-gradient-to-br from-white to-orange-50 overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl border border-orange-100 hover:scale-105 cursor-pointer">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-orange-100 p-3 rounded-xl">
                <FiMic className="h-7 w-7 text-orange-600" />
              </div>
              <span className="text-orange-600 text-xs font-semibold">This week</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Practice Sessions</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stats?.thisWeek.practiceSessions || 0}</p>
              <p className="text-xs text-gray-500">
                Practice makes perfect!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Breakdown - Modern Design */}
      {stats?.weeklyProgress.breakdown && stats.weeklyProgress.breakdown.length > 0 && (
        <div className="bg-gradient-to-br from-white to-gray-50 shadow-lg rounded-2xl border border-gray-200">
          <div className="px-6 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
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
                  listening: 'bg-blue-100 text-blue-700',
                  speaking: 'bg-green-100 text-green-700',
                  reading: 'bg-purple-100 text-purple-700',
                  writing: 'bg-orange-100 text-orange-700'
                };
                return (
                  <div key={activity.activityType} className="flex items-center justify-between p-4 rounded-xl bg-white border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${activityColors[activity.activityType] || 'bg-gray-100'}`}>
                        {activityIcons[activity.activityType]}
                      </div>
                      <span className="text-sm font-semibold text-gray-900 capitalize">
                        {activity.activityType}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{hours}h</p>
                      <p className="text-xs text-gray-500">{minutes}min</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}