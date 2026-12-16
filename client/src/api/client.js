import axios from 'axios';

const TOKEN_KEY = 'freelancehub_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export function getApiError(err) {
  const data = err?.response?.data;
  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item.field && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }
  return {
    message: data?.message || err?.message || 'Something went wrong',
    fieldErrors,
  };
}

export default api;
