import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Loader2,
  ArrowUpDown,
} from 'lucide-react';
import { requestService, equipmentService } from '../services/storage';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ToastProvider, useToast } from '../components/ui/Toast';
import { type Request, type RequestStatus, type Equipment } from '../types';
import { format } from 'date-fns';

const statusOptions = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'NEW', label: 'Новое' },
  { value: 'IN_PROGRESS', label: 'В работе' },
  { value: 'CLOSED', label: 'Закрыто' },
];

const statusLabels: Record<RequestStatus, string> = {
  NEW: 'Новое',
  IN_PROGRESS: 'В работе',
  CLOSED: 'Закрыто',
};

const statusColors: Record<RequestStatus, string> = {
  NEW: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-purple-100 text-purple-800',
  CLOSED: 'bg-gray-100 text-gray-800',
};

function RequestsContent() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [equipmentFilter, setEquipmentFilter] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'status' | 'equipment'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showModal, setShowModal] = useState(false);
  const [editingRequest, setEditingRequest] = useState<Request | null>(null);
  const [viewingRequest, setViewingRequest] = useState<Request | null>(null);
  const [formData, setFormData] = useState({
    equipmentId: '',
    description: '',
    status: 'NEW' as RequestStatus,
  });
  const [formErrors, setFormErrors] = useState<Partial<typeof formData>>({});
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const fetchData = () => {
    try {
      setLoading(true);
      const eqList = equipmentService.getAll();
      setEquipmentList(eqList);
      
      let data = requestService.getAll();
      
      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        data = data.filter(req => 
          req.description.toLowerCase().includes(searchLower) ||
          req.equipment?.name.toLowerCase().includes(searchLower) ||
          req.equipment?.inventoryNumber.toLowerCase().includes(searchLower)
        );
      }
      
      // Apply status filter
      if (statusFilter !== 'ALL') {
        data = data.filter(req => req.status === statusFilter);
      }
      
      // Apply equipment filter
      if (equipmentFilter) {
        data = data.filter(req => req.equipmentId === equipmentFilter);
      }
      
      // Apply sorting
      data.sort((a, b) => {
        let aVal: string | number;
        let bVal: string | number;

        if (sortBy === 'equipment') {
          aVal = a.equipment?.name || '';
          bVal = b.equipment?.name || '';
        } else if (sortBy === 'status') {
          aVal = a.status;
          bVal = b.status;
        } else {
          aVal = new Date(a.createdAt).getTime();
          bVal = new Date(b.createdAt).getTime();
        }

        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = String(bVal).toLowerCase();
        }
        
        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
      
      // Attach equipment info
      data = data.map(req => ({
        ...req,
        equipment: eqList.find(eq => eq.id === req.equipmentId),
      }));
      
      setRequests(data);
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось загрузить обращения' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter, equipmentFilter, sortBy, sortOrder]);

  const handleSort = (key: string) => {
    if (key === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key as typeof sortBy);
      setSortOrder('asc');
    }
  };

  const openCreateModal = () => {
    setEditingRequest(null);
    setFormData({ equipmentId: '', description: '', status: 'NEW' });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (req: Request) => {
    setEditingRequest(req);
    setFormData({
      equipmentId: String(req.equipmentId),
      description: req.description,
      status: req.status,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openViewModal = (req: Request) => {
    setViewingRequest(req);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRequest(null);
    setViewingRequest(null);
  };

  const validateForm = () => {
    const errors: Partial<typeof formData> = {};
    if (!formData.equipmentId) errors.equipmentId = 'Оборудование обязательно';
    if (!formData.description.trim()) errors.description = 'Описание обязательно';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      if (editingRequest) {
        requestService.update(editingRequest.id, {
          description: formData.description,
          status: formData.status,
        });
        addToast({ type: 'success', title: 'Успешно', message: 'Обращение обновлено' });
      } else {
        requestService.create({
          equipmentId: parseInt(formData.equipmentId),
          description: formData.description,
          status: formData.status,
        });
        addToast({ type: 'success', title: 'Успешно', message: 'Обращение создано' });
      }
      closeModal();
      fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось сохранить обращение' });
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Вы уверены, что хотите удалить это обращение?')) return;

    try {
      requestService.delete(id);
      addToast({ type: 'success', title: 'Успешно', message: 'Обращение удалено' });
      fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось удалить обращение' });
      console.error(err);
    }
  };

  const columns = [
    { key: 'id', header: 'ID', sortable: true, className: 'font-mono' },
    { key: 'equipment', header: 'Оборудование', sortable: true, render: (req: Request) => req.equipment?.name || '—' },
    { key: 'description', header: 'Описание', render: (req: Request) => req.description.substring(0, 60) + (req.description.length > 60 ? '...' : '') },
    {
      key: 'status',
      header: 'Статус',
      sortable: true,
      render: (req: Request) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[req.status]}`}>
          {statusLabels[req.status]}
        </span>
      ),
    },
    { key: 'createdAt', header: 'Дата создания', sortable: true, render: (req: Request) => format(new Date(req.createdAt), 'dd.MM.yyyy HH:mm') },
    {
      key: 'actions',
      header: 'Действия',
      render: (req: Request) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openViewModal(req)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Просмотр"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(req)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Редактировать"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(req.id)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-error hover:bg-red-50 transition-colors"
            aria-label="Удалить"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Обращения</h1>
          <p className="text-gray-500 mt-1">Управление обращениями по обслуживанию</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-2" />
          Создать обращение
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-card border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по описанию, оборудованию..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            options={statusOptions}
            placeholder="Фильтр по статусу"
            className="w-full sm:w-40"
          />
          <Select
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value ? parseInt(e.target.value) : '')}
            options={[
              { value: '', label: 'Все оборудование' },
              ...equipmentList.map((eq) => ({ value: String(eq.id), label: `${eq.name} (${eq.inventoryNumber})` })),
            ]}
            placeholder="Фильтр по оборудованию"
            className="w-full sm:w-48"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
        <Table<Request>
          columns={columns}
          data={requests}
          keyExtractor={(req) => req.id}
          loading={loading}
          emptyMessage="Обращения не найдены"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingRequest ? 'Редактировать обращение' : 'Создать обращение'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Оборудование *"
            value={formData.equipmentId}
            onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
            error={formErrors.equipmentId}
            options={equipmentList.map((eq) => ({ value: String(eq.id), label: `${eq.name} (${eq.inventoryNumber}) — ${eq.room}` }))}
            placeholder="Выберите оборудование"
            required
          />
          <div className="w-full">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1.5">
              Описание неисправности *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className={`
                w-full px-4 py-2.5 rounded-lg border transition-colors duration-200
                bg-white text-gray-900 placeholder-gray-400 resize-none
                focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
                ${formErrors.description ? 'border-error focus:ring-error' : 'border-gray-300 hover:border-gray-400'}
              `}
              placeholder="Опишите неисправность..."
              required
              aria-invalid={formErrors.description ? 'true' : 'false'}
            />
            {formErrors.description && (
              <p className="mt-1.5 text-sm text-error" role="alert">
                {formErrors.description}
              </p>
            )}
          </div>
          {editingRequest && (
            <Select
              label="Статус"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as RequestStatus })}
              options={statusOptions.filter((o) => o.value !== 'ALL')}
            />
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Отмена
            </Button>
            <Button type="submit" loading={submitting}>
              {editingRequest ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={!!viewingRequest}
        onClose={() => setViewingRequest(null)}
        title="Просмотр обращения"
        size="md"
      >
        {viewingRequest && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">ID</p>
                <p className="font-mono text-gray-900">{viewingRequest.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Оборудование</p>
                <p className="font-medium text-gray-900">{viewingRequest.equipment?.name || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Инв. номер</p>
                <p className="font-mono text-gray-900">{viewingRequest.equipment?.inventoryNumber || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Кабинет</p>
                <p className="font-medium text-gray-900">{viewingRequest.equipment?.room || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Статус</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[viewingRequest.status]}`}>
                  {statusLabels[viewingRequest.status]}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Дата создания</p>
                <p className="font-medium text-gray-900">{format(new Date(viewingRequest.createdAt), 'dd.MM.yyyy HH:mm')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Последнее обновление</p>
                <p className="font-medium text-gray-900">{format(new Date(viewingRequest.updatedAt), 'dd.MM.yyyy HH:mm')}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Описание неисправности</p>
              <p className="mt-1 text-gray-900 whitespace-pre-wrap">{viewingRequest.description}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function RequestsPage() {
  return (
    <ToastProvider>
      <RequestsContent />
    </ToastProvider>
  );
}