import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSession, saveSession, clearSession } from '../src/api/session.ts';
import { ApiError, getProfile } from '../src/api/client.ts';

test('session survives reload and is removed on logout', () => {
  const values = new Map();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key),
    },
  });
  const session = { token: 'test-token', expiresAt: Date.now() + 60000 };
  saveSession({ ...session, password: 'must-not-be-saved' });
  assert.deepEqual(readSession(), session);
  assert.deepEqual(JSON.parse(values.get('nexus.session')), session);
  clearSession();
  assert.equal(readSession(), undefined);
  saveSession({ token: 'expired', expiresAt: Date.now() - 1 });
  assert.equal(readSession(), undefined);
  assert.equal(values.has('nexus.session'), false);
  values.set('nexus.session', '{broken');
  assert.equal(readSession(), undefined);
  assert.equal(values.has('nexus.session'), false);
});

test('profile is read from the protected /me endpoint', async t => {
  const profile = {
    id: '101',
    first_name: 'Илья',
    last_name: 'Атмажитов',
    email: 'test@example.test',
    username: 'i.atmazhitov',
  };
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/api/v1/me');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.equal(options.cache, 'no-store');
    return Response.json(profile);
  });
  assert.deepEqual(await getProfile('test-token'), profile);
});

test('profile lookup distinguishes invalid session from server failure', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({
    error: { code: 'unauthenticated', message: 'missing or invalid token' },
  }, { status: 401 }));
  await assert.rejects(getProfile('invalid'), e => e instanceof ApiError && e.status === 401);
  fetch.mock.mockImplementation(async () => Response.json({
    error: { code: 'internal', message: 'internal error' },
  }, { status: 500 }));
  await assert.rejects(getProfile('test-token'), e => e instanceof ApiError && e.status === 500);
  fetch.mock.mockImplementation(async () => Response.json({ id: '101' }));
  await assert.rejects(getProfile('test-token'), /Invalid profile response/);
});
