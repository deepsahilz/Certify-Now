import axios from 'axios';
import axiosRetry from 'axios-retry';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '',
  timeout: 30000,
});

// Retry on network errors or 5xx responses (3 attempts, exponential backoff)
axiosRetry(axiosInstance, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) =>
    axiosRetry.isNetworkError(error) ||
    axiosRetry.isRetryableError(error),
});

// Request interceptor — attach auth token if available
axiosInstance.interceptors.request.use(
  (config) => {
    // Example: attach Bearer token from localStorage or a session store
    // const token = getAuthToken(); // replace with your actual auth source
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — normalize and report errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    // Only log in non-production environments
    if (process.env.NODE_ENV !== 'production') {
      if (status && status >= 400 && status < 500) {
        console.warn(`Axios Warning [${status}]:`, message);
      } else {
        console.error(`Axios Error [${status ?? 'Network'}]:`, message);
      }
    }

    // Hook into your error reporter in production (Sentry, Datadog, etc.)
    // if (process.env.NODE_ENV === 'production') {
    //   Sentry.captureException(error);
    // }

    // Handle specific status codes globally
    if (status === 401) {
      // e.g. redirect to login, clear session
      // router.push('/login');
    }

    if (status === 403) {
      // e.g. show "Access Denied" toast
    }

    if (status === 429) {
      // Rate limited — you may want to surface this to the user
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;