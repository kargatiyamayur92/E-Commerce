import axiosInstance from './axiosInstance';
import type { ApiResponse, WishlistResponse } from '../types';

export const wishlistApi = {
  getWishlist: () =>
    axiosInstance.get<ApiResponse<WishlistResponse[]>>('/wishlist'),

  addItem: (productId: number) =>
    axiosInstance.post<ApiResponse<unknown>>(`/wishlist/items/${productId}`),

  removeItem: (productId: number) =>
    axiosInstance.delete<ApiResponse<unknown>>(`/wishlist/items/${productId}`),

  clearWishlist: () => axiosInstance.delete<ApiResponse<unknown>>('/wishlist'),
};
