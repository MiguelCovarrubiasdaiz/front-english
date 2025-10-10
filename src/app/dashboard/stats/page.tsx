'use client';

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { FiTrendingUp, FiTarget, FiBook, FiActivity } from 'react-icons/fi';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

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

interface ActivityDistribution {
  distribution: Array<{
    activityType: string;
    totalMinutes: string;
    sessionCount: string;
    avgDuration: string;
    percentage: string;
  }>;
  totalMinutes: number;
}

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];

const activityLabels = {
  listening: 'Listening',
  speaking: 'Speaking',
  reading: 'Reading',
  writing: 'Writing'
};

export default function StatsPage() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [activityDistribution, setActivityDistribution] = useState<ActivityDistribution | null>(null);
  const [progressHistory, setProgressHistory] = useState<any[]>([]);
  const [vocabularyGrowth, setVocabularyGrowth] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    return {
      startDate: thirtyDaysAgo.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    };
  });

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const [dashboard, distribution, history, growth] = await Promise.all([
        api.stats.getDashboard(),
        api.stats.getActivityDistribution(dateFilter),
        api.stats.getProgressHistory(8),
        api.stats.getVocabularyGrowth(6)
      ]);

      if (dashboard) setDashboardStats(dashboard);
      if (distribution) setActivityDistribution(distribution);
      if (history?.progressHistory) setProgressHistory(history.progressHistory);
      if (growth?.vocabularyGrowth) setVocabularyGrowth(growth.vocabularyGrowth);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = async () => {
    try {
      const response = await api.stats.getActivityDistribution(dateFilter);
      if (response) {
        setActivityDistribution(response);
      }
    } catch (error) {
      console.error('Error updating distribution:', error);
    }
  };

  const formatMinutesToHours = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const prepareChartData = () => {
    if (!activityDistribution) return [];

    return activityDistribution.distribution.map(item => ({
      name: activityLabels[item.activityType as keyof typeof activityLabels] || item.activityType,
      minutes: parseInt(item.totalMinutes),
      hours: parseInt(item.totalMinutes) / 60,
      sessions: parseInt(item.sessionCount),
      percentage: parseFloat(item.percentage)
    }));
  };

  const preparePieData = () => {
    if (!activityDistribution) return [];

    return activityDistribution.distribution.map((item, index) => ({
      name: activityLabels[item.activityType as keyof typeof activityLabels] || item.activityType,
      value: parseInt(item.totalMinutes),
      percentage: parseFloat(item.percentage),
      color: COLORS[index % COLORS.length]
    }));
  };

  const prepareProgressHistoryData = () => {
    const weeklyData: { [key: string]: any } = {};

    progressHistory.forEach(item => {
      const weekKey = `${item.year}-W${item.week}`;
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = {
          week: weekKey,
          listening: 0,
          speaking: 0,
          reading: 0,
          writing: 0,
          total: 0
        };
      }
      const minutes = parseInt(item.totalMinutes);
      weeklyData[weekKey][item.activityType] = minutes;
      weeklyData[weekKey].total += minutes;
    });

    return Object.values(weeklyData).slice(-8);
  };

  const prepareVocabularyData = () => {
    return vocabularyGrowth.map(item => ({
      month: `${item.year}-${String(item.month).padStart(2, '0')}`,
      learned: parseInt(item.wordsLearned),
      mastered: parseInt(item.wordsMastered),
      total: parseInt(item.wordsLearned)
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const chartData = prepareChartData();
  const pieData = preparePieData();
  const historyData = prepareProgressHistoryData();
  const vocabData = prepareVocabularyData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Estadísticas</h1>
        <p className="text-gray-300">Analiza tu progreso y rendimiento de aprendizaje</p>
      </div>

      {/* Overview Cards */}
      {dashboardStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
            <div className="flex items-center">
              <FiTarget className="h-8 w-8 text-blue-400 mr-3" />
              <div>
                <p className="text-sm text-gray-400">Progreso Semanal</p>
                <p className="text-2xl font-bold text-gray-100">{dashboardStats.weeklyProgress.percentage}%</p>
                <p className="text-xs text-gray-500">
                  {formatMinutesToHours(dashboardStats.weeklyProgress.current)} / {formatMinutesToHours(dashboardStats.weeklyProgress.goal)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
            <div className="flex items-center">
              <FiBook className="h-8 w-8 text-green-400 mr-3" />
              <div>
                <p className="text-sm text-gray-400">Vocabulario</p>
                <p className="text-2xl font-bold text-gray-100">{dashboardStats.vocabulary.total}</p>
                <p className="text-xs text-gray-500">{dashboardStats.vocabulary.mastered} dominadas</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
            <div className="flex items-center">
              <FiTrendingUp className="h-8 w-8 text-purple-400 mr-3" />
              <div>
                <p className="text-sm text-gray-400">Entradas Diario</p>
                <p className="text-2xl font-bold text-gray-100">{dashboardStats.thisWeek.diaryEntries}</p>
                <p className="text-xs text-gray-500">Esta semana</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
            <div className="flex items-center">
              <FiActivity className="h-8 w-8 text-orange-400 mr-3" />
              <div>
                <p className="text-sm text-gray-400">Sesiones Práctica</p>
                <p className="text-2xl font-bold text-gray-100">{dashboardStats.thisWeek.practiceSessions}</p>
                <p className="text-xs text-gray-500">Esta semana</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Date Filter */}
      <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-4 rounded-lg shadow-xl">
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
          <Button onClick={handleFilterChange}>
            Actualizar
          </Button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Distribution Bar Chart */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Distribución por Actividad</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#E5E7EB' }}
                itemStyle={{ color: '#E5E7EB' }}
                formatter={(value: any, name: string) => {
                  if (name === 'hours') {
                    return [`${Number(value).toFixed(1)}h`, 'Horas'];
                  }
                  return [value, name === 'sessions' ? 'Sesiones' : 'Minutos'];
                }}
              />
              <Bar dataKey="hours" fill="#3B82F6" name="hours" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Distribution Pie Chart */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Distribución Porcentual</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#E5E7EB' }}
                itemStyle={{ color: '#E5E7EB' }}
                formatter={(value: any) => [`${formatMinutesToHours(value)}`, 'Tiempo']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Progress History */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Progreso Semanal (8 semanas)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="week" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#E5E7EB' }}
                itemStyle={{ color: '#E5E7EB' }}
                formatter={(value: any) => [`${formatMinutesToHours(value)}`, 'Total']}
              />
              <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Vocabulary Growth */}
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Crecimiento Vocabulario (6 meses)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={vocabData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#E5E7EB' }}
                itemStyle={{ color: '#E5E7EB' }}
              />
              <Bar dataKey="learned" fill="#10B981" name="Aprendidas" />
              <Bar dataKey="mastered" fill="#8B5CF6" name="Dominadas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Activity Table */}
      {activityDistribution && (
        <div className="bg-gray-900/90 backdrop-blur-xl border border-gray-700/50 rounded-lg shadow-xl">
          <div className="px-6 py-4 border-b border-gray-800">
            <h3 className="text-lg font-semibold text-gray-100">Detalles por Actividad</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-800">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actividad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Tiempo Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Sesiones
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Promedio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Porcentaje
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-900/50 divide-y divide-gray-800">
                {activityDistribution.distribution.map((item, index) => (
                  <tr key={item.activityType} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-100 capitalize">
                      {activityLabels[item.activityType as keyof typeof activityLabels] || item.activityType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {formatMinutesToHours(parseInt(item.totalMinutes))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {item.sessionCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {item.avgDuration}min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-700 rounded-full h-2 mr-2">
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${item.percentage}%`,
                              backgroundColor: COLORS[index % COLORS.length]
                            }}
                          ></div>
                        </div>
                        {item.percentage}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}