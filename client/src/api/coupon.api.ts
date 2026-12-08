import axiosInstance from './axiosInstance';
import type { ApiResponse, Coupon, DiscountType } from '../types';

export interface CouponPayload {
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  useLimit: number;
  expiresAt: string; // DD-MM-YYYY
}

export const couponApi = {
  getAll: () => axiosInstance.get<ApiResponse<Coupon[]>>('/coupon'),

  create: (payload: CouponPayload) =>
    axiosInstance.post<ApiResponse<Coupon>>('/coupon', payload),

  validate: (code: string, orderAmount: number) =>
    axiosInstance.post<ApiResponse<Coupon>>('/coupon/validate', {
      code,
      orderAmount,
    }),

  update: (id: number, payload: CouponPayload) =>
    axiosInstance.patch<ApiResponse<Coupon>>(`/coupon/${id}`, payload),

  remove: (id: number) =>
    axiosInstance.delete<ApiResponse<Coupon>>(`/coupon/${id}`),
};
