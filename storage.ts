import type { Equipment, Request, ActivityLog, EquipmentStatus, RequestStatus } from '../types';

const STORAGE_KEYS = {
  EQUIPMENT: 'it_inventory_equipment',
  REQUESTS: 'it_inventory_requests',
  ACTIVITY_LOG: 'it_inventory_activity_log',
};

function generateId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function getFromStorage<T>(key: string, defaultValue: T[] = []): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function addActivityLog(action: string, description: string): void {
  const logs = getFromStorage<ActivityLog>(STORAGE_KEYS.ACTIVITY_LOG);
  const newLog: ActivityLog = {
    id: generateId(),
    action,
    description,
    createdAt: new Date().toISOString(),
  };
  logs.unshift(newLog);
  if (logs.length > 1000) logs.length = 1000;
  saveToStorage(STORAGE_KEYS.ACTIVITY_LOG, logs);
}

// Equipment API
export const equipmentService = {
  getAll: (): Equipment[] => {
    return getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
  },

  getById: (id: number): Equipment | undefined => {
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    return equipment.find(e => e.id === id);
  },

  create: (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt' | 'requests'>): Equipment => {
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    
    // Check unique inventory number
    if (equipment.some(e => e.inventoryNumber === data.inventoryNumber)) {
      throw new Error('Инвентарный номер уже существует');
    }

    const now = new Date().toISOString();
    const newEquipment: Equipment = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      requests: [],
    };

    equipment.push(newEquipment);
    saveToStorage(STORAGE_KEYS.EQUIPMENT, equipment);
    addActivityLog('CREATE_EQUIPMENT', `Added equipment: ${data.name} (${data.inventoryNumber}) in ${data.room}`);
    return newEquipment;
  },

  update: (id: number, data: Partial<Equipment>): Equipment => {
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    const index = equipment.findIndex(e => e.id === id);
    
    if (index === -1) {
      throw new Error('Оборудование не найдено');
    }

    // Check unique inventory number if changed
    if (data.inventoryNumber && data.inventoryNumber !== equipment[index].inventoryNumber) {
      if (equipment.some(e => e.inventoryNumber === data.inventoryNumber && e.id !== id)) {
        throw new Error('Инвентарный номер уже существует');
      }
    }

    const updated = {
      ...equipment[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    equipment[index] = updated;
    saveToStorage(STORAGE_KEYS.EQUIPMENT, equipment);
    addActivityLog('UPDATE_EQUIPMENT', `Updated equipment: ${updated.name} (${updated.inventoryNumber})`);
    return updated;
  },

  delete: (id: number): void => {
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    const index = equipment.findIndex(e => e.id === id);
    
    if (index === -1) {
      throw new Error('Оборудование не найдено');
    }

    const deleted = equipment[index];
    equipment.splice(index, 1);
    saveToStorage(STORAGE_KEYS.EQUIPMENT, equipment);
    
    // Also delete related requests
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
    const filteredRequests = requests.filter(r => r.equipmentId !== id);
    saveToStorage(STORAGE_KEYS.REQUESTS, filteredRequests);
    
    addActivityLog('DELETE_EQUIPMENT', `Deleted equipment: ${deleted.name} (${deleted.inventoryNumber})`);
  },
};

// Requests API
export const requestService = {
  getAll: (): Request[] => {
    return getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
  },

  getById: (id: number): Request | undefined => {
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
    return requests.find(r => r.id === id);
  },

  create: (data: Omit<Request, 'id' | 'createdAt' | 'updatedAt' | 'equipment'>): Request => {
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    const eq = equipment.find(e => e.id === data.equipmentId);

    const now = new Date().toISOString();
    const newRequest: Request = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      equipment: eq,
    };

    requests.push(newRequest);
    saveToStorage(STORAGE_KEYS.REQUESTS, requests);
    addActivityLog('CREATE_REQUEST', `Created request for ${eq?.name || 'Unknown'} (${eq?.inventoryNumber || 'N/A'}): ${data.description}`);
    return newRequest;
  },

  update: (id: number, data: Partial<Request>): Request => {
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    const index = requests.findIndex(r => r.id === id);
    
    if (index === -1) {
      throw new Error('Обращение не найдено');
    }

    const updated = {
      ...requests[index],
      ...data,
      updatedAt: new Date().toISOString(),
      equipment: equipment.find(e => e.id === (data.equipmentId || requests[index].equipmentId)),
    };
    requests[index] = updated;
    saveToStorage(STORAGE_KEYS.REQUESTS, requests);
    addActivityLog('UPDATE_REQUEST', `Updated request #${id} for ${updated.equipment?.name || 'Unknown'}: status changed to ${updated.status}`);
    return updated;
  },

  delete: (id: number): void => {
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);
    const index = requests.findIndex(r => r.id === id);
    
    if (index === -1) {
      throw new Error('Обращение не найдено');
    }

    const deleted = requests[index];
    requests.splice(index, 1);
    saveToStorage(STORAGE_KEYS.REQUESTS, requests);
    addActivityLog('DELETE_REQUEST', `Deleted request #${id} for ${deleted.equipment?.name || 'Unknown'} (${deleted.equipment?.inventoryNumber || 'N/A'})`);
  },
};

// Dashboard API
export const dashboardService = {
  getStats: () => {
    const equipment = getFromStorage<Equipment>(STORAGE_KEYS.EQUIPMENT);
    const requests = getFromStorage<Request>(STORAGE_KEYS.REQUESTS);

    const equipmentByStatus = [
      { status: 'WORKING' as EquipmentStatus, count: equipment.filter(e => e.status === 'WORKING').length, label: 'Исправен' },
      { status: 'NEEDS_CHECK' as EquipmentStatus, count: equipment.filter(e => e.status === 'NEEDS_CHECK').length, label: 'Требует проверки' },
      { status: 'BROKEN' as EquipmentStatus, count: equipment.filter(e => e.status === 'BROKEN').length, label: 'Неисправен' },
    ];

    const requestsByStatus = [
      { status: 'NEW' as RequestStatus, count: requests.filter(r => r.status === 'NEW').length, label: 'Новое' },
      { status: 'IN_PROGRESS' as RequestStatus, count: requests.filter(r => r.status === 'IN_PROGRESS').length, label: 'В работе' },
      { status: 'CLOSED' as RequestStatus, count: requests.filter(r => r.status === 'CLOSED').length, label: 'Закрыто' },
    ];

    const recentRequests = [...requests]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map(r => ({
        ...r,
        equipment: equipment.find(e => e.id === r.equipmentId),
      }));

    return {
      equipment: {
        total: equipment.length,
        working: equipmentByStatus[0].count,
        needsCheck: equipmentByStatus[1].count,
        broken: equipmentByStatus[2].count,
      },
      requests: {
        total: requests.length,
        new: requestsByStatus[0].count,
        inProgress: requestsByStatus[1].count,
        closed: requestsByStatus[2].count,
      },
      charts: {
        equipmentByStatus,
        requestsByStatus,
      },
      recentRequests,
    };
  },
};

// Activity Log API
export const activityService = {
  getAll: (page = 1, limit = 20) => {
    const logs = getFromStorage<ActivityLog>(STORAGE_KEYS.ACTIVITY_LOG);
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
      activities: logs.slice(start, end),
      pagination: {
        page,
        limit,
        total: logs.length,
        totalPages: Math.ceil(logs.length / limit),
      },
    };
  },
};