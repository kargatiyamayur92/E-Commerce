import axiosInstance from './axiosInstance';
import type { ApiResponse, User, UserRole } from '../types';

export interface RegisterPayload {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role?: UserRole;
  adminPass?: string;
}

export interface LoginPayload {
  mobileOremail: string;
  password: string;
  role?: UserRole;
}

export interface ChangePasswordPayload {
  email: string;
  otp: string;
  password: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    axiosInstance.post<ApiResponse<User>>('/auth/register', payload),

  login: (payload: LoginPayload) =>
    axiosInstance.post<ApiResponse<null>>('/auth/login', payload),

  logout: () => axiosInstance.post<ApiResponse<null>>('/auth/logout'),

  getMe: () => axiosInstance.get<ApiResponse<User>>('/auth/me'),

  sendOtp: (email: string) =>
    axiosInstance.post<ApiResponse<null>>('/auth/send_otp', { email }),

  changePassword: (payload: ChangePasswordPayload) =>
    axiosInstance.patch<ApiResponse<null>>('/auth/change-password', payload),
};
