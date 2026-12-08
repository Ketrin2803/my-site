import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Loader2,
} from 'lucide-react';
import { equipmentService } from '../services/storage';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ToastProvider, useToast } from '../components/ui/Toast';
import { type Equipment, type EquipmentStatus } from '../types';
import { format } from 'date-fns';

const statusOptions = [
  { value: 'ALL', label: 'Все состояния' },
  { value: 'WORKING', label: 'Исправен' },
  { value: 'NEEDS_CHECK', label: 'Требует проверки' },
  { value: 'BROKEN', label: 'Неисправен' },
];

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

function EquipmentContent() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EquipmentStatus>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'inventoryNumber' | 'room' | 'status' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showModal, setShowModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [viewingEquipment, setViewingEquipment] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    inventoryNumber: '',
    room: '',
    status: 'WORKING' as EquipmentStatus,
  });
  const [formErrors, setFormErrors] = useState<Partial<typeof formData>>({});
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const fetchEquipment = () => {
    try {
      setLoading(true);
      let data = equipmentService.getAll();
      
      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        data = data.filter(eq => 
          eq.name.toLowerCase().includes(searchLower) ||
          eq.inventoryNumber.toLowerCase().includes(searchLower) ||
          eq.room.toLowerCase().includes(searchLower)
        );
      }
      
      // Apply status filter
      if (statusFilter !== 'ALL') {
        data = data.filter(eq => eq.status === statusFilter);
      }
      
      // Apply sorting
      data.sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }
        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
      
      setEquipment(data);
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось загрузить оборудование' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [search, statusFilter, sortBy, sortOrder]);

  const handleSort = (key: string) => {
    if (key === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key as typeof sortBy);
      setSortOrder('asc');
    }
  };

  const openCreateModal = () => {
    setEditingEquipment(null);
    setFormData({ name: '', inventoryNumber: '', room: '', status: 'WORKING' });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (eq: Equipment) => {
    setEditingEquipment(eq);
    setFormData({
      name: eq.name,
      inventoryNumber: eq.inventoryNumber,
      room: eq.room,
      status: eq.status,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openViewModal = (eq: Equipment) => {
    setViewingEquipment(eq);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEquipment(null);
    setViewingEquipment(null);
  };

  const validateForm = () => {
    const errors: Partial<typeof formData> = {};
    if (!formData.name.trim()) errors.name = 'Название обязательно';
    if (!formData.inventoryNumber.trim()) errors.inventoryNumber = 'Инвентарный номер обязателен';
    if (!formData.room.trim()) errors.room = 'Кабинет обязателен';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      if (editingEquipment) {
        equipmentService.update(editingEquipment.id, formData);
        addToast({ type: 'success', title: 'Успешно', message: 'Оборудование обновлено' });
      } else {
        equipmentService.create(formData);
        addToast({ type: 'success', title: 'Успешно', message: 'Оборудование добавлено' });
      }
      closeModal();
      fetchEquipment();
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message.includes('Инвентарный номер')) {
        setFormErrors({ inventoryNumber: error.message });
      } else {
        addToast({ type: 'error', title: 'Ошибка', message: error.message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Вы уверены, что хотите удалить это оборудование?')) return;

    try {
      equipmentService.delete(id);
      addToast({ type: 'success', title: 'Успешно', message: 'Оборудование удалено' });
      fetchEquipment();
    } catch (err) {
      addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось удалить оборудование' });
      console.error(err);
    }
  };

  const columns = [
    { key: 'id', header: 'ID', sortable: true, className: 'font-mono' },
    { key: 'name', header: 'Наименование', sortable: true },
    { key: 'inventoryNumber', header: 'Инв. номер', sortable: true },
    { key: 'room', header: 'Кабинет', sortable: true },
    { key: 'createdAt', header: 'Дата добавления', sortable: true, render: (eq: Equipment) => format(new Date(eq.createdAt), 'dd.MM.yyyy') },
    {
      key: 'status',
      header: 'Состояние',
      sortable: true,
      render: (eq: Equipment) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[eq.status]}`}>
          {statusLabels[eq.status]}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Действия',
      render: (eq: Equipment) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openViewModal(eq)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Просмотр"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(eq)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Редактировать"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(eq.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Оборудование</h1>
          <p className="text-gray-500 mt-1">Управление компьютерной техникой</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4 mr-2" />
          Добавить оборудование
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-card border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по названию, инв. номеру, кабинету..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            options={statusOptions}
            placeholder="Фильтр по состоянию"
            className="w-full sm:w-48"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
        <Table<Equipment>
          columns={columns}
          data={equipment}
          keyExtractor={(eq) => eq.id}
          loading={loading}
          emptyMessage="Оборудование не найдено"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingEquipment ? 'Редактировать оборудование' : 'Добавить оборудование'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Наименование *"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="Например: Компьютер"
            required
          />
          <Input
            label="Инвентарный номер *"
            value={formData.inventoryNumber}
            onChange={(e) => setFormData({ ...formData, inventoryNumber: e.target.value })}
            error={formErrors.inventoryNumber}
            placeholder="Например: INV-001"
            required
          />
          <Input
            label="Кабинет *"
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            error={formErrors.room}
            placeholder="Например: Каб. 12"
            required
          />
          <Select
            label="Состояние *"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as EquipmentStatus })}
            options={statusOptions.filter((o) => o.value !== 'ALL')}
            required
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Отмена
            </Button>
            <Button type="submit" loading={submitting}>
              {editingEquipment ? 'Сохранить' : 'Добавить'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={!!viewingEquipment}
        onClose={() => setViewingEquipment(null)}
        title="Просмотр оборудования"
        size="md"
      >
        {viewingEquipment && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">ID</p>
                <p className="font-mono text-gray-900">{viewingEquipment.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Наименование</p>
                <p className="font-medium text-gray-900">{viewingEquipment.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Инвентарный номер</p>
                <p className="font-mono text-gray-900">{viewingEquipment.inventoryNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Кабинет</p>
                <p className="font-medium text-gray-900">{viewingEquipment.room}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Состояние</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[viewingEquipment.status]}`}>
                  {statusLabels[viewingEquipment.status]}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Дата добавления</p>
                <p className="font-medium text-gray-900">{format(new Date(viewingEquipment.createdAt), 'dd.MM.yyyy HH:mm')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Последнее обновление</p>
                <p className="font-medium text-gray-900">{format(new Date(viewingEquipment.updatedAt), 'dd.MM.yyyy HH:mm')}</p>
              </div>
            </div>
            {viewingEquipment.requests && viewingEquipment.requests.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Связанные обращения ({viewingEquipment.requests.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {viewingEquipment.requests.map((req) => (
                    <div key={req.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{req.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[req.status]}`}>
                          {statusLabels[req.status]}
                        </span>
                        <span className="text-xs text-gray-500">{format(new Date(req.createdAt), 'dd.MM.yyyy')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export function EquipmentPage() {
  return (
    <ToastProvider>
      <EquipmentContent />
    </ToastProvider>
  );
}