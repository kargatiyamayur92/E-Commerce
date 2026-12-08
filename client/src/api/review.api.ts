import axiosInstance from './axiosInstance';
import type { ApiResponse, Review } from '../types';

export interface ReviewPayload {
  productId: number;
  rating: number;
  comment: string;
}

export const reviewApi = {
  create: (payload: ReviewPayload) =>
    axiosInstance.post<ApiResponse<Review>>('/review', payload),

  update: (id: number, payload: ReviewPayload) =>
    axiosInstance.patch<ApiResponse<Review>>(`/review/${id}`, payload),

  remove: (id: number) =>
    axiosInstance.delete<ApiResponse<Review>>(`/review/${id}`),
};
