import { useEffect, useState, useMemo } from 'react';
import { Search, Filter, Loader2, Clock, RefreshCw } from 'lucide-react';
import { activityService } from '../services/storage';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Table } from '../components/ui/Table';
import { ToastProvider, useToast } from '../components/ui/Toast';
import { type ActivityLog } from '../types';
import { format } from 'date-fns';

const actionLabels: Record<string, string> = {
  CREATE_EQUIPMENT: 'Добавление оборудования',
  UPDATE_EQUIPMENT: 'Изменение оборудования',
  DELETE_EQUIPMENT: 'Удаление оборудования',
  CREATE_REQUEST: 'Создание обращения',
  UPDATE_REQUEST: 'Изменение обращения',
  DELETE_REQUEST: 'Удаление обращения',
};

const actionColors: Record<string, string> = {
  CREATE_EQUIPMENT: 'bg-green-100 text-green-800',
  UPDATE_EQUIPMENT: 'bg-blue-100 text-blue-800',
  DELETE_EQUIPMENT: 'bg-red-100 text-red-800',
  CREATE_REQUEST: 'bg-purple-100 text-purple-800',
  UPDATE_REQUEST: 'bg-yellow-100 text-yellow-800',
  DELETE_REQUEST: 'bg-orange-100 text-orange-800',
};

function HistoryContent() {
  const [allActivities, setAllActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const limit = 20;
  const { addToast } = useToast();

  const fetchActivities = () => {
    try {
      setLoading(true);
      const data = activityService.getAll(1, 1000); // Get all for filtering
      setAllActivities(data.activities);
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось загрузить историю' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
    // Listen for storage changes
    window.addEventListener('storage', fetchActivities);
    return () => window.removeEventListener('storage', fetchActivities);
  }, []);

  // Filter and paginate
  const filteredActivities = useMemo(() => {
    let result = allActivities;
    
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(a => a.description.toLowerCase().includes(searchLower));
    }
    
    if (actionFilter !== 'ALL') {
      result = result.filter(a => a.action === actionFilter);
    }
    
    return result;
  }, [allActivities, search, actionFilter]);

  const totalPages = Math.ceil(filteredActivities.length / limit);
  const paginatedActivities = filteredActivities.slice((page - 1) * limit, page * limit);

  const actionOptions = [
    { value: 'ALL', label: 'Все действия' },
    { value: 'CREATE_EQUIPMENT', label: 'Добавление оборудования' },
    { value: 'UPDATE_EQUIPMENT', label: 'Изменение оборудования' },
    { value: 'DELETE_EQUIPMENT', label: 'Удаление оборудования' },
    { value: 'CREATE_REQUEST', label: 'Создание обращения' },
    { value: 'UPDATE_REQUEST', label: 'Изменение обращения' },
    { value: 'DELETE_REQUEST', label: 'Удаление обращения' },
  ];

  const columns = [
    { key: 'id', header: 'ID', className: 'font-mono' },
    {
      key: 'action',
      header: 'Действие',
      render: (activity: ActivityLog) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${actionColors[activity.action] || 'bg-gray-100 text-gray-800'}`}>
          {actionLabels[activity.action] || activity.action}
        </span>
      ),
    },
    { key: 'description', header: 'Описание' },
    { key: 'createdAt', header: 'Дата и время', render: (activity: ActivityLog) => format(new Date(activity.createdAt), 'dd.MM.yyyy HH:mm:ss') },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">История действий</h1>
          <p className="text-gray-500 mt-1">Журнал всех изменений в системе</p>
        </div>
        <Button variant="secondary" onClick={fetchActivities}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Обновить
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-card border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по описанию..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <Select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            options={actionOptions}
            placeholder="Фильтр по действию"
            className="w-full sm:w-56"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
        <Table<ActivityLog>
          columns={columns}
          data={paginatedActivities}
          keyExtractor={(a) => a.id}
          loading={loading}
          emptyMessage="История действий пуста"
        />
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Назад
          </Button>
          <span className="px-4 text-sm text-gray-600">
            Страница {page} из {totalPages} (всего {filteredActivities.length} записей)
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Вперёд
          </Button>
        </div>
      )}
    </div>
  );
}

export function HistoryPage() {
  return (
    <ToastProvider>
      <HistoryContent />
    </ToastProvider>
  );
}