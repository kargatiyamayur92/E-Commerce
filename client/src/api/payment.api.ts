import axiosInstance from './axiosInstance';
import type { ApiResponse, Payment } from '../types';

export interface InitiatePaymentPayload {
  orderId: number;
  paymentGateway: string;
  method: string;
}

export const paymentApi = {
  initiate: (payload: InitiatePaymentPayload) =>
    axiosInstance.post<ApiResponse<Payment>>('/payment/initiate', payload),

  verify: (id: number) =>
    axiosInstance.post<ApiResponse<Payment>>('/payment/verify', { id }),

  getDetails: (id: number) =>
    axiosInstance.get<ApiResponse<Payment>>(`/payment/${id}`),
};
