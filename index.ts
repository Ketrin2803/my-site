export type EquipmentStatus = 'WORKING' | 'NEEDS_CHECK' | 'BROKEN';
export type RequestStatus = 'NEW' | 'IN_PROGRESS' | 'CLOSED';

export interface Equipment {
  id: number;
  name: string;
  inventoryNumber: string;
  room: string;
  status: EquipmentStatus;
  createdAt: string;
  updatedAt: string;
  requests?: Request[];
}

export interface Request {
  id: number;
  equipmentId: number;
  equipment?: Equipment;
  description: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  description: string;
  createdAt: string;
}

export interface DashboardStats {
  equipment: {
    total: number;
    working: number;
    needsCheck: number;
    broken: number;
  };
  requests: {
    total: number;
    new: number;
    inProgress: number;
    closed: number;
  };
  charts: {
    equipmentByStatus: { status: EquipmentStatus; count: number; label: string }[];
    requestsByStatus: { status: RequestStatus; count: number; label: string }[];
  };
  recentRequests: Request[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  error: string;
}