import api from './api';

export async function getNotificationsForUser() {
  const { data } = await api.get('/notifications');
  return data.notifications;
}

export async function markNotificationRead(notificationId) {
  await api.patch(`/notifications/${notificationId}/read`);
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all');
}