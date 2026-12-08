import { useEffect, useState } from 'react';
import {
  Monitor,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileText,
  Clock,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { dashboardService } from '../services/storage';
import { Button } from '../components/ui/Button';
import { Table } from '../components/ui/Table';
import { type DashboardStats, type Request } from '../types';
import { format } from 'date-fns';

const statusLabels: Record<string, string> = {
  WORKING: 'Исправен',
  NEEDS_CHECK: 'Требует проверки',
  BROKEN: 'Неисправен',
  NEW: 'Новое',
  IN_PROGRESS: 'В работе',
  CLOSED: 'Закрыто',
};

const statusColors: Record<string, string> = {
  WORKING: 'bg-green-100 text-green-800',
  NEEDS_CHECK: 'bg-yellow-100 text-yellow-800',
  BROKEN: 'bg-red-100 text-red-800',
  NEW: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-purple-100 text-purple-800',
  CLOSED: 'bg-gray-100 text-gray-800',
};

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  trend?: number;
}

function StatCard({ title, value, icon: Icon, color, bgColor, trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-card border border-gray-100 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {trend !== undefined && (
            <div className="mt-2 flex items-center gap-1">
              {trend >= 0 ? (
                <TrendingUp className="w-4 h-4 text-success" />
              ) : (
                <TrendingDown className="w-4 h-4 text-error" />
              )}
              <span className={`text-sm font-medium ${trend >= 0 ? 'text-success' : 'text-error'}`}>
                {Math.abs(trend)}%
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${bgColor}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = () => {
      try {
        setLoading(true);
        const data = dashboardService.getStats();
        setStats(data);
      } catch (err) {
        setError('Не удалось загрузить статистику');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    // Listen for storage changes to update stats in real-time
    window.addEventListener('storage', fetchStats);
    return () => window.removeEventListener('storage', fetchStats);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-card border border-gray-100 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-8 bg-gray-200 rounded w-1/4" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-card border border-gray-100 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
              <div className="space-y-3">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="h-4 bg-gray-200 rounded" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-error mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ошибка загрузки</h2>
        <p className="text-gray-500 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Повторить</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Главная панель</h1>
          <p className="text-gray-500 mt-1">Обзор состояния оборудования и обращений</p>
        </div>
        <div className="flex gap-2">
         
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Всего оборудования"
          value={stats?.equipment.total || 0}
          icon={Monitor}
          color="text-primary"
          bgColor="bg-primary/10"
        />
        <StatCard
          title="Исправно"
          value={stats?.equipment.working || 0}
          icon={CheckCircle}
          color="text-success"
          bgColor="bg-green-100"
        />
        <StatCard
          title="Требует проверки"
          value={stats?.equipment.needsCheck || 0}
          icon={AlertTriangle}
          color="text-warning"
          bgColor="bg-yellow-100"
        />
        <StatCard
          title="Неисправно"
          value={stats?.equipment.broken || 0}
          icon={XCircle}
          color="text-error"
          bgColor="bg-red-100"
        />
      </div>

      {/* Charts and recent requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Equipment status chart */}
        <div className="bg-white rounded-xl p-6 shadow-card border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Состояние оборудования</h2>
          <div className="space-y-4">
            {stats?.charts.equipmentByStatus.map((item) => (
              <div key={item.status} className="flex items-center gap-4">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      item.status === 'WORKING'
                        ? '#4CAF50'
                        : item.status === 'NEEDS_CHECK'
                        ? '#FF9800'
                        : '#F44336',
                  }}
                />
                <span className="text-sm font-medium text-gray-700 w-32">{item.label}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stats.equipment.total > 0 ? (item.count / stats.equipment.total) * 100 : 0}%`,
                      backgroundColor:
                        item.status === 'WORKING'
                          ? '#4CAF50'
                          : item.status === 'NEEDS_CHECK'
                          ? '#FF9800'
                          : '#F44336',
                    }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-900 w-16 text-right">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Requests status chart */}
        <div className="bg-white rounded-xl p-6 shadow-card border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Статусы обращений</h2>
          <div className="space-y-4">
            {stats?.charts.requestsByStatus.map((item) => (
              <div key={item.status} className="flex items-center gap-4">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      item.status === 'NEW'
                        ? '#3978B8'
                        : item.status === 'IN_PROGRESS'
                        ? '#9C27B0'
                        : '#9E9E9E',
                  }}
                />
                <span className="text-sm font-medium text-gray-700 w-32">{item.label}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stats.requests.total > 0 ? (item.count / stats.requests.total) * 100 : 0}%`,
                      backgroundColor:
                        item.status === 'NEW'
                          ? '#3978B8'
                          : item.status === 'IN_PROGRESS'
                          ? '#9C27B0'
                          : '#9E9E9E',
                    }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-900 w-16 text-right">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent requests */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Последние обращения</h2>
          <Button variant="ghost" size="sm">
            Все обращения
          </Button>
        </div>
        <Table<Request>
          columns={[
            { key: 'id', header: 'ID', className: 'font-mono' },
            { key: 'equipment', header: 'Оборудование', render: (req) => req.equipment?.name || '—' },
            { key: 'description', header: 'Описание', render: (req) => req.description.substring(0, 50) + (req.description.length > 50 ? '...' : '') },
            {
              key: 'status',
              header: 'Статус',
              render: (req) => (
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[req.status]}`}
                >
                  {statusLabels[req.status] || req.status}
                </span>
              ),
            },
            { key: 'createdAt', header: 'Дата', render: (req) => format(new Date(req.createdAt), 'dd.MM.yyyy HH:mm') },
          ]}
          data={stats?.recentRequests || []}
          keyExtractor={(req) => req.id}
          emptyMessage="Нет недавних обращений"
        />
      </div>
    </div>
  );
}