import axiosInstance from './axiosInstance';
import type { ApiResponse, CartResponse } from '../types';

export const cartApi = {
  getCart: () => axiosInstance.get<ApiResponse<CartResponse[]>>('/cart'),

  addItem: (variantId: number, quantity: number) =>
    axiosInstance.post<ApiResponse<unknown>>('/cart/items', {
      variantId,
      quantity,
    }),

  // Matches backend cart.controller.ts exact parameter name `cartIteamId`
  updateItem: (cartIteamId: number, quantity: number) =>
    axiosInstance.patch<ApiResponse<unknown>>('/cart/items', {
      cartIteamId,
      quantity,
    }),

  // Backend deletes by variantId passed as :itemId
  removeItem: (variantId: number) =>
    axiosInstance.delete<ApiResponse<unknown>>(`/cart/items/${variantId}`),

  clearCart: () => axiosInstance.delete<ApiResponse<unknown>>('/cart'),
};
