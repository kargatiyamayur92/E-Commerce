import axiosInstance from './axiosInstance';
import type { ApiResponse, DashboardStats, Product, User } from '../types';

export interface DashboardQuery {
  period: '7d' | '30d' | '90d' | 'custom';
  startDate: string;
  endDate: string;
}

export const adminApi = {
  getDashboard: (params: DashboardQuery) =>
    axiosInstance.get<ApiResponse<DashboardStats>>('/admin/dashboard', {
      data: params
    }),

  getAllUsers: () => axiosInstance.get<ApiResponse<User[]>>('/admin/users'),

  updateUserRole: (id: number) =>
    axiosInstance.patch<ApiResponse<User>>(`/admin/users/${id}/role`),

  getInventory: () =>
    axiosInstance.get<ApiResponse<Product[]>>('/admin/inventory'),

  toggleUserActive: (id: number, isActive: boolean) => {
    axiosInstance.patch<ApiResponse<DashboardStats>>(`admin/ToggleUserActive/${id}`,
      
        isActive
      
    )
  }

};
