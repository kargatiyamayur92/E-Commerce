import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Required for backend ACCESS_TOKEN httpOnly cookie
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosInstance.interceptors.response.use(
  (response) => {
    // Handle backend middleware returning apierror with HTTP 200
    if (
      response.data &&
      typeof response.data.statusCode === 'number' &&
      response.data.statusCode >= 400
    ) {
      return Promise.reject({
        response: {
          status: response.data.statusCode,
          data: response.data,
        },
        message: response.data.message || 'Request failed',
      });
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
