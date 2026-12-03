import axios from 'axios';

const KEY = 'hms.session';
export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
export const saveSession = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const clearSession = () => localStorage.removeItem(KEY);

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((cfg) => {
  const s = getSession();
  if (s?.token) cfg.headers.Authorization = `Bearer ${s.token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLogin) {
      clearSession();
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

const words = (k) => k.replace(/([A-Z])/g, ' $1').toLowerCase();

/** Turns an API error into one sentence a person can act on. */
export function errorMessage(err) {
  const d = err.response?.data;
  if (d?.errors && Object.keys(d.errors).length) {
    return Object.entries(d.errors).map(([k, v]) => `${words(k.replace(/\[\d+\]/g, ''))}: ${v}`).join('; ');
  }
  if (d?.message) return d.message;
  if (err.response?.status === 403) return 'Your role does not allow this action.';
  if (!err.response) return 'Cannot reach the server. Check that the backend is running.';
  return 'Something went wrong. Try again.';
}

export default api;
