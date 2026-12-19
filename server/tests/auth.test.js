import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAuthToken,
  hashPassword,
  verifyAuthToken,
  verifyPassword,
} from '../src/utils/auth.js';
import { requireAuth } from '../src/middleware/auth.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('hashPassword produces unique salted hashes that verify correctly', () => {
  const hashA = hashPassword('campus123');
  const hashB = hashPassword('campus123');
  assert.notEqual(hashA, hashB);
  assert.equal(verifyPassword('campus123', hashA), true);
  assert.equal(verifyPassword('wrongpass', hashA), false);
  assert.equal(verifyPassword('campus123', 'malformed'), false);
});

test('createAuthToken and verifyAuthToken round-trip and reject tampering', () => {
  const token = createAuthToken({
    _id: '65f1234567890abcdef12345',
    name: 'Prince Makadiya',
    email: 'prince@college.edu',
  });
  const payload = verifyAuthToken(token);
  assert.ok(payload);
  assert.equal(payload.sub, '65f1234567890abcdef12345');
  assert.equal(payload.name, 'Prince Makadiya');
  assert.equal(payload.email, 'prince@college.edu');

  const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;
  assert.equal(verifyAuthToken(tampered), null);
  assert.equal(verifyAuthToken('not.a.token'), null);
  assert.equal(verifyAuthToken(null), null);
});

test('requireAuth rejects missing or invalid bearer tokens with 401', () => {
  const resMissing = createMockRes();
  let nextCalled = false;
  requireAuth({ headers: {} }, resMissing, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resMissing.statusCode, 401);

  const resBad = createMockRes();
  requireAuth({ headers: { authorization: 'Bearer invalid.token.here' } }, resBad, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resBad.statusCode, 401);
});

test('requireAuth attaches req.user and calls next() for valid tokens', () => {
  const token = createAuthToken({
    _id: '65f1234567890abcdef99999',
    name: 'Riya Patel',
    email: 'riya@college.edu',
  });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = createMockRes();
  let nextCalled = false;
  requireAuth(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, {
    id: '65f1234567890abcdef99999',
    name: 'Riya Patel',
    email: 'riya@college.edu',
  });
});
