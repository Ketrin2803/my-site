import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { Equipment, Request, ActivityLog, DashboardStats, PaginatedResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const message = error.response?.data as { error?: string } | undefined;
        console.error('API Error:', message?.error || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Equipment API
  async getEquipment(params?: {
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<Equipment[]> {
    const response = await this.client.get<Equipment[]>('/equipment', { params });
    return response.data;
  }

  async getEquipmentById(id: number): Promise<Equipment> {
    const response = await this.client.get<Equipment>(`/equipment/${id}`);
    return response.data;
  }

  async createEquipment(data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt' | 'requests'>): Promise<Equipment> {
    const response = await this.client.post<Equipment>('/equipment', data);
    return response.data;
  }

  async updateEquipment(id: number, data: Partial<Equipment>): Promise<Equipment> {
    const response = await this.client.put<Equipment>(`/equipment/${id}`, data);
    return response.data;
  }

  async deleteEquipment(id: number): Promise<void> {
    await this.client.delete(`/equipment/${id}`);
  }

  // Requests API
  async getRequests(params?: {
    search?: string;
    status?: string;
    equipmentId?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<Request[]> {
    const response = await this.client.get<Request[]>('/requests', { params });
    return response.data;
  }

  async getRequestById(id: number): Promise<Request> {
    const response = await this.client.get<Request>(`/requests/${id}`);
    return response.data;
  }

  async createRequest(data: Omit<Request, 'id' | 'createdAt' | 'updatedAt' | 'equipment'>): Promise<Request> {
    const response = await this.client.post<Request>('/requests', data);
    return response.data;
  }

  async updateRequest(id: number, data: Partial<Request>): Promise<Request> {
    const response = await this.client.put<Request>(`/requests/${id}`, data);
    return response.data;
  }

  async deleteRequest(id: number): Promise<void> {
    await this.client.delete(`/requests/${id}`);
  }

  // Dashboard API
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await this.client.get<DashboardStats>('/dashboard');
    return response.data;
  }

  // Activity Log API
  async getActivityLog(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<ActivityLog>> {
    const response = await this.client.get<PaginatedResponse<ActivityLog>>('/activity', { params });
    return response.data;
  }
}

export const api = new ApiClient();