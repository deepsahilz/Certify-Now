import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor if needed (e.g., for auth tokens)
axiosInstance.interceptors.request.use(
  (config) => {
    // You can add logic here to add auth headers if you're not using Supabase's built-in auth for some requests
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors here
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    console.error('Axios Error:', message);
    return Promise.reject(error);
  }
);

export default axiosInstance;
