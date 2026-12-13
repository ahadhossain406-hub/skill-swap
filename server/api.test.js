// Automated API tests (Node.js built-in test runner, no extra package needed).
//
// Run (from the server folder):
//   npm run db:reset      <- sample data must be fresh
//   npm run dev           <- in another terminal
//   npm test
//
// To test the hosted API instead:
//   API_URL=https://skill-swap-4tu9.onrender.com/api npm test
import test from 'node:test';
import assert from 'node:assert/strict';

const API = process.env.API_URL || 'http://localhost:4000/api';

async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

async function login(email, password = 'password123') {
  const { data } = await call('/auth/login', { method: 'POST', body: { email, password } });
  return data.token;
}

test('AT-API-01 health check says the database is connected', async () => {
  const { status, data } = await call('/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
  assert.equal(data.database, 'connected');
});

test('AT-API-02 login with a correct password returns a token', async () => {
  const { status, data } = await call('/auth/login', {
    method: 'POST',
    body: { email: 'ayesha@skillswap.com', password: 'password123' },
  });
  assert.equal(status, 200);
  assert.ok(data.token);
  assert.equal(data.user.email, 'ayesha@skillswap.com');
});

test('AT-API-03 login with a wrong password is rejected (401)', async () => {
  const { status, data } = await call('/auth/login', {
    method: 'POST',
    body: { email: 'ayesha@skillswap.com', password: 'wrong-password' },
  });
  assert.equal(status, 401);
  assert.equal(data.message, 'Invalid email or password.');
});

test('AT-API-04 register with an existing email is rejected (409)', async () => {
  const { status } = await call('/auth/register', {
    method: 'POST',
    body: { name: 'Copy Cat', email: 'ayesha@skillswap.com', password: 'secret123' },
  });
  assert.equal(status, 409);
});

test('AT-API-05 a protected route without a token is rejected (401)', async () => {
  const { status } = await call('/users');
  assert.equal(status, 401);
});

test('AT-API-06 matches of Ayesha: Tanvir 75, Mehedi 50, Imran 25', async () => {
  const token = await login('ayesha@skillswap.com');
  const { status, data } = await call('/matches', { token });
  assert.equal(status, 200);

  const byName = Object.fromEntries(data.matches.map((m) => [m.user.name, m]));
  assert.equal(byName['Tanvir Hasan'].score, 75);
  assert.equal(byName['Tanvir Hasan'].isMutual, true);
  assert.equal(byName['Mehedi Hasan'].score, 50);
  assert.equal(byName['Mehedi Hasan'].isMutual, true);
  assert.equal(byName['Imran Hossain'].score, 25);
  assert.equal(byName['Imran Hossain'].isMutual, false);
});

test('AT-API-07 a request to oneself is rejected (400)', async () => {
  const token = await login('ayesha@skillswap.com');
  const { status } = await call('/requests', {
    method: 'POST',
    token,
    body: { toUserId: 1, offeredSkillId: 1, requestedSkillId: 9 },
  });
  assert.equal(status, 400);
});

test('AT-API-08 a second pending request between the same users is rejected (409)', async () => {
  // The sample data already has a pending request between Tanvir and Ayesha.
  const token = await login('ayesha@skillswap.com');
  const { status } = await call('/requests', {
    method: 'POST',
    token,
    body: { toUserId: 2, offeredSkillId: 1, requestedSkillId: 5 },
  });
  assert.equal(status, 409);
});

test('AT-API-09 accepting a request as the wrong user is rejected (403)', async () => {
  // Request 3 was sent by Ayesha to Imran, so only Imran can accept it.
  const token = await login('ayesha@skillswap.com');
  const { status } = await call('/requests/3', { method: 'PATCH', token, body: { action: 'accept' } });
  assert.equal(status, 403);
});

test('AT-API-10 a session in the past is rejected (400)', async () => {
  const token = await login('ayesha@skillswap.com');
  const { status, data } = await call('/sessions', {
    method: 'POST',
    token,
    body: { requestId: 2, skillId: 6, date: '2020-01-01', time: '10:00', durationMins: 60, mode: 'online' },
  });
  assert.equal(status, 400);
  assert.match(data.message, /future/i);
});

test('AT-API-11 reviewing a session that is not completed is rejected (400)', async () => {
  // Session 1 is still scheduled and Ayesha is its learner.
  const token = await login('ayesha@skillswap.com');
  const { status } = await call('/reviews', { method: 'POST', token, body: { sessionId: 1, rating: 5 } });
  assert.equal(status, 400);
});

test('AT-API-12 a non-member cannot log a contribution (403)', async () => {
  const token = await login('nusrat@skillswap.com');
  const { status } = await call('/projects/1/contributions', {
    method: 'POST',
    token,
    body: { description: 'Trying to log work', hours: 2 },
  });
  assert.equal(status, 403);
});

test('AT-API-13 the skill list is public and has 23 skills', async () => {
  const { status, data } = await call('/skills');
  assert.equal(status, 200);
  assert.equal(data.skills.length, 23);
});

test('AT-API-14 other users\' e-mail addresses are never returned', async () => {
  const token = await login('ayesha@skillswap.com');
  const { status, data } = await call('/users', { token });
  assert.equal(status, 200);
  assert.ok(data.users.length > 0);
  assert.ok(data.users.every((user) => user.email === undefined));
});