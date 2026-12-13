import api from './api';

export async function getAllSkills() {
  const { data } = await api.get('/skills');
  return data.skills;
}

export async function getCategories() {
  const { data } = await api.get('/skills/categories');
  return data.categories;
}