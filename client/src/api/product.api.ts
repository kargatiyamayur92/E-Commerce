import axiosInstance from './axiosInstance';
import type { ApiResponse, Product, ProductVariant } from '../types';

export interface UpdateProductPayload {
  brand: string;
  description: string;
  name: string;
  price: number;
  comparePrice: number;
}

export const productApi = {
  getAll: () => axiosInstance.get<ApiResponse<Product[]>>('/product'),

  getById: (id: number) =>
    axiosInstance.get<ApiResponse<Product>>(`/product/${id}`),

  getByCategory: (categoryId: number) =>
    axiosInstance.get<ApiResponse<Product[]>>(`/product/category/${categoryId}`),

  /**
   * Expects FormData with file field `productimage` plus:
   * brand, description, name, stock, sku, comparePrice, price, attributes, categoryId
   */
  create: (formData: FormData) =>
    axiosInstance.post<ApiResponse<unknown>>('/product', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id: number, payload: UpdateProductPayload) =>
    axiosInstance.patch<ApiResponse<unknown>>(`/product/${id}`, payload),

  remove: (id: number) =>
    axiosInstance.delete<ApiResponse<Product>>(`/product/${id}`),

  updateStatus: (id: number, status: string) =>
    axiosInstance.patch<ApiResponse<Product>>(`/product/${id}/status`, { status }),

  updateVariantStock: (variantId: number, stock: number) =>
    axiosInstance.patch<ApiResponse<ProductVariant>>(
      `/product/variants/${variantId}/stock`,
      { stock }
    ),
};
