import api, { clearToken, getToken, setToken } from './api';

export async function register({ name, email, password }) {
  const { data } = await api.post('/auth/register', { name, email, password });
  setToken(data.token);
  return data.user;
}

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  setToken(data.token);
  return data.user;
}

export async function logout() {
  clearToken();
}

// Page refresh-e token thakle user-ke server theke ane.
export async function getCurrentUser() {
  if (!getToken()) return null;
  try {
    const { data } = await api.get('/auth/me');
    return data.user;
  } catch (error) {
    if (error.status === 401) clearToken(); // token expire
    return null;
  }
}

export async function updateUser(userId, updates) {
  const { data } = await api.patch('/users/me', updates);
  return data.user;
}