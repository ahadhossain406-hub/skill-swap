import api from './api';

export async function getAllUsers() {
  const { data } = await api.get('/users');
  return data.users;
}

export async function getUserById(id) {
  try {
    const { data } = await api.get(`/users/${id}`);
    return data.user;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}