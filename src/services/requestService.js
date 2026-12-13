import api from './api';

export async function getRequestsForUser() {
  const { data } = await api.get('/requests');
  return data.requests;
}

export async function createRequest({ toUserId, offeredSkillId, requestedSkillId, message }) {
  const { data } = await api.post('/requests', { toUserId, offeredSkillId, requestedSkillId, message });
  return data.request;
}

// action = 'accept' | 'decline' | 'cancel'
export async function updateRequestStatus(requestId, userId, action) {
  const { data } = await api.patch(`/requests/${requestId}`, { action });
  return data.request;
}