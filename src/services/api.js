import axios from 'axios';

const TOKEN_KEY = 'skillswap_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Ekhane-i frontend API-r shathe jore. Address VITE_API_URL theke ashe.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 60000, // Render free plan ghum theke uthte 1 minute lagte pare
});

// Protita request-e login token pathai.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Error hole backend-er message-ta Error object-e rakhi, jate screen-e dekhano jay.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.message;
    const message =
      typeof serverMessage === 'string'
        ? serverMessage
        : error.response
        ? 'Something went wrong. Please try again.'
        : error.request
        ? 'Cannot reach the server. Please try again in a moment.'
        : error.message;
    const friendly = new Error(message);
    friendly.status = error.response?.status;
    return Promise.reject(friendly);
  }
);

export default api;