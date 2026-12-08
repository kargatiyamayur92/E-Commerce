import axiosInstance from './axiosInstance';
import type { Address, ApiResponse } from '../types';

export type AddressPayload = Omit<Address, 'id' | 'userId' | 'isDefault'>;

export const addressApi = {
  getAll: () => axiosInstance.get<ApiResponse<Address[]>>('/address'),

  create: (payload: AddressPayload) =>
    axiosInstance.post<ApiResponse<Address>>('/address', payload),

  update: (id: number, payload: AddressPayload) =>
    axiosInstance.patch<ApiResponse<Address>>(`/address/${id}`, payload),

  remove: (id: number) =>
    axiosInstance.delete<ApiResponse<Address>>(`/address/${id}`),

  setDefault: (id: number) =>
    axiosInstance.patch<ApiResponse<Address>>(`/address/${id}/default`),
};
