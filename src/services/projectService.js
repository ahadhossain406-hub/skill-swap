import api from './api';

export async function getAllProjects() {
  const { data } = await api.get('/projects');
  return data.projects;
}

export async function getProjectById(projectId) {
  try {
    const { data } = await api.get(`/projects/${projectId}`);
    return data.project;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function createProject({ title, description, skillIds, githubUrl, demoUrl }) {
  const { data } = await api.post('/projects', { title, description, skillIds, githubUrl, demoUrl });
  return data.project;
}

export async function editProject(projectId, userId, { title, description, skillIds, githubUrl, demoUrl }) {
  const { data } = await api.put(`/projects/${projectId}`, { title, description, skillIds, githubUrl, demoUrl });
  return data.project;
}

export async function deleteProject(projectId) {
  await api.delete(`/projects/${projectId}`);
}

export async function toggleLike(projectId) {
  const { data } = await api.post(`/projects/${projectId}/like`);
  return data.project;
}

export async function addComment(projectId, userId, text) {
  const { data } = await api.post(`/projects/${projectId}/comments`, { text });
  return data.project;
}

export async function deleteComment(projectId, commentId) {
  const { data } = await api.delete(`/projects/${projectId}/comments/${commentId}`);
  return data.project;
}

export async function addMember(projectId, ownerId, newUserId, role) {
  const { data } = await api.post(`/projects/${projectId}/members`, { userId: newUserId, role });
  return data.project;
}

export async function removeMember(projectId, ownerId, memberUserId) {
  const { data } = await api.delete(`/projects/${projectId}/members/${memberUserId}`);
  return data.project;
}

export async function addContribution(projectId, userId, { description, hours }) {
  const { data } = await api.post(`/projects/${projectId}/contributions`, { description, hours });
  return data.project;
}

export async function deleteContribution(projectId, contributionId) {
  const { data } = await api.delete(`/projects/${projectId}/contributions/${contributionId}`);
  return data.project;
}