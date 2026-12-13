import api from './api';

export async function getReviewsForUser(userId) {
  const { data } = await api.get(`/reviews/user/${userId}`);
  return data.reviews;
}

export async function getReviewForSession(sessionId) {
  const { data } = await api.get(`/reviews/session/${sessionId}`);
  return data.review;
}

export async function createReview({ sessionId, rating, comment }) {
  const { data } = await api.post('/reviews', { sessionId, rating, comment });
  return data.review;
}