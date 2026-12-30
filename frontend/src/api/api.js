import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const req = err.config;
    const url = req?.url || '';
    const skip = ['/auth/login', '/auth/register', '/auth/refresh-token', '/auth/logout'];

    if (
      err.response?.status !== 401 ||
      !req ||
      req._retry ||
      skip.some((path) => url.includes(path))
    ) {
      return Promise.reject(err);
    }

    req._retry = true;

    try {
      refreshing ??= api.post('/auth/refresh-token').finally(() => {
        refreshing = null;
      });
      await refreshing;
      return api(req);
    } catch (refreshErr) {
      return Promise.reject(refreshErr);
    }
  }
);

export default api;