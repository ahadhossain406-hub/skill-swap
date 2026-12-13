import api from './api';

export async function getSessionsForUser() {
  const { data } = await api.get('/sessions');
  return data.sessions;
}

export async function createSession({ requestId, skillId, date, time, durationMins, mode, location, notes }) {
  const { data } = await api.post('/sessions', { requestId, skillId, date, time, durationMins, mode, location, notes });
  return data.session;
}

// action = 'complete' | 'cancel'
export async function updateSessionStatus(sessionId, userId, action) {
  const { data } = await api.patch(`/sessions/${sessionId}`, { action });
  return data.session;
}