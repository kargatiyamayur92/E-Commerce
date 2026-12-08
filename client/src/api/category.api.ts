import axiosInstance from './axiosInstance';
import type { ApiResponse, Category } from '../types';

export interface CategoryPayload {
  name: string;
  description: string;
}

export const categoryApi = {
  getAll: () => axiosInstance.get<ApiResponse<Category[]>>('/category'),

  getById: (id: number) =>
    axiosInstance.get<ApiResponse<Category>>(`/category/${id}`),

  create: (payload: CategoryPayload) =>
    axiosInstance.post<ApiResponse<Category>>('/category', payload),

  update: (id: number, payload: CategoryPayload) =>
    axiosInstance.patch<ApiResponse<Category>>(`/category/${id}`, payload),

  remove: (id: number) =>
    axiosInstance.delete<ApiResponse<Category>>(`/category/${id}`),
};
