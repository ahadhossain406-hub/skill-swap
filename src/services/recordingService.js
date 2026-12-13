import api from './api';

export async function getRecordingsForUser() {
  const { data } = await api.get('/recordings');
  return data.recordings;
}

// Video file server-e upload hoy (multipart form).
export async function saveRecording({ blob, session, title, durationSec }) {
  const extension = blob.type.includes('mp4') ? 'mp4' : 'webm';
  const form = new FormData();
  form.append('sessionId', session.id);
  form.append('durationSec', durationSec);
  form.append('title', title);
  form.append('video', blob, `recording.${extension}`);

  const { data } = await api.post('/recordings', form, { timeout: 300000 });
  return data.recording;
}

export async function getRecordingBlob(recordingId) {
  try {
    const { data } = await api.get(`/recordings/${recordingId}/file`, { responseType: 'blob' });
    return data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function deleteRecording(recordingId) {
  await api.delete(`/recordings/${recordingId}`);
}