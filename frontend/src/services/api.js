import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
  timeout: 10000,
});

// Request deduplication: prevent concurrent duplicate GET requests
const inFlight = new Map();

const requestKey = (config) => `${config.method?.toUpperCase() || 'GET'}:${config.url || ''}`;

const originalRequest = api.request.bind(api);

api.request = async (config) => {
  const nextConfig = { ...config };

  // Let the browser/axios set the correct Content-Type (including multipart boundary).
  if (typeof FormData !== 'undefined' && nextConfig.data instanceof FormData) {
    if (nextConfig.headers) {
      const headers = { ...nextConfig.headers };
      delete headers['Content-Type'];
      delete headers['content-type'];
      nextConfig.headers = headers;
    }
  } else if (nextConfig.data && !(typeof FormData !== 'undefined' && nextConfig.data instanceof FormData)) {
    // Axios sets JSON content-type automatically for plain objects; keep explicit header out.
  }

  const key = requestKey(nextConfig);

  if (nextConfig.method?.toLowerCase() === 'get' && inFlight.has(key)) {
    return inFlight.get(key);
  }

  const promise = originalRequest(nextConfig).finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
};

// Automatic token refresh on 401
let isRefreshing = false;
let refreshPromise = null;
const failedQueue = [];

const processQueue = (error = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve();
  });
  failedQueue.length = 0;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Never retry the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = api
          .post('/auth/refresh')
          .then(() => {
            isRefreshing = false;
            refreshPromise = null;
            processQueue();
          })
          .catch((refreshErr) => {
            isRefreshing = false;
            refreshPromise = null;
            processQueue(refreshErr);
          });
      }

      return refreshPromise.then(() => api(originalRequest)).catch((err) => {
        return Promise.reject(err);
      });
    }

    return Promise.reject(error);
  }
);

export default api;
