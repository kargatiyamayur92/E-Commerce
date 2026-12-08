import axiosInstance from './axiosInstance';
import type { ApiResponse, Order, OrderItem, Shipment } from '../types';

export interface CheckoutPayload {
  couponcode?: string;
  shippingCountry: string;
  shippingPostalCode: string;
  shippingState: string;
  shippingCity: string;
  shippingAddress: string;
  shippingMobile: string;
  shippingName: string;
  // Matches exact field names in order.controller.ts
  cartIems: Array<{ ProductId: number; quantity: number }>;
}

export interface CheckoutResponseData {
  Order: Order;
  orderItems: OrderItem[];
  shipment: Shipment;
}

export const orderApi = {
  checkout: (payload: CheckoutPayload) =>
    axiosInstance.post<ApiResponse<CheckoutResponseData>>('/order/checkout', payload),

  getMyOrders: () => axiosInstance.get<ApiResponse<Order[]>>('/order/my-orders'),

  getOrderById: (id: number) =>
    axiosInstance.get<ApiResponse<Order>>(`/order/${id}`),

  cancelOrder: (id: number) =>
    axiosInstance.patch<ApiResponse<Order>>(`/order/${id}/cancel`),

  // Admin endpoints
  getAllOrders: () => axiosInstance.get<ApiResponse<Order[]>>('/order/admin/all'),

  updateOrderStatus: (id: number, status: string) =>
    axiosInstance.patch<ApiResponse<Order>>(`/order/admin/${id}/status`, { status }),
};
