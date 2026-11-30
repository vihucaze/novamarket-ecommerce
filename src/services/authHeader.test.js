import test from 'node:test';
import assert from 'node:assert/strict';

import { applyStoredToken } from './authHeader.js';

test('S11 an explicit Authorization header is never overwritten', () => {
  const config = { headers: { Authorization: 'Bearer NEW' } };

  applyStoredToken(config, 'OLD');

  assert.equal(config.headers.Authorization, 'Bearer NEW');
});

test('S11 falls back to the stored token when none is explicit', () => {
  const config = { headers: {} };

  applyStoredToken(config, 'OLD');

  assert.equal(config.headers.Authorization, 'Bearer OLD');
});

test('S11 leaves the request untouched without a stored token', () => {
  const config = { headers: {} };

  applyStoredToken(config, null);

  assert.equal(config.headers.Authorization, undefined);
});

test('S11 respects an AxiosHeaders instance with an explicit Authorization', () => {
  const config = {
    headers: {
      has: (name) => name === 'Authorization',
      Authorization: 'Bearer NEW',
    },
  };

  applyStoredToken(config, 'OLD');

  assert.equal(config.headers.Authorization, 'Bearer NEW');
});
