import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Replace with your backend API URL
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const req = err.config;
    const skip = ['/auth/login', '/auth/register', '/auth/refresh'];

    if (err.response?.status !== 401 || req._retry || skip.includes(req.url)) {
      return Promise.reject(err);
    }

    req._retry = true;
    refreshing ??= api
    .post('/auth/refresh').
    finally(() => (refreshing = null));

    await refreshing;
    return api(req);
  }
)

export default api;