
import axiosInstance from './axiosInstance';
import type { ApiResponse, User } from '../types';

export const userApi = {
  getProfile: () =>
    axiosInstance.get<ApiResponse<User>>('/user/profile'),

  updateProfile: (name: string) =>
    axiosInstance.patch<ApiResponse<User>>('/user/profile', { name }),

  // Upload profile image
  uploadProfileImage: (image: File) => {
    const formData = new FormData();
    formData.append('image', image);

    return axiosInstance.patch<ApiResponse<User>>(
      '/user/profile/image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
  },

  deactivateAccount: () =>
    axiosInstance.delete<ApiResponse<User>>('/user/account'),
};
