import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeRegex, parseReportDate } from '../src/utils/validators.js';
import { errorHandler, notFoundHandler } from '../src/middleware/errorHandler.js';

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

test('escapeRegex escapes all regex metacharacters safely', () => {
  const raw = 'Earbuds (White) [Case]+*?^${}|\\.';
  const escaped = escapeRegex(raw);
  const regex = new RegExp(escaped, 'i');
  assert.equal(regex.test(raw), true);
  assert.equal(regex.test('Earbuds White Case'), false);
});

test('parseReportDate parses valid YYYY-MM-DD at UTC noon', () => {
  const parsed = parseReportDate('2026-12-18');
  assert.ok(parsed instanceof Date);
  assert.equal(parsed.toISOString(), '2026-12-18T12:00:00.000Z');
});

test('parseReportDate rejects rollover and invalid dates', () => {
  assert.equal(parseReportDate('2026-02-31'), null);
  assert.equal(parseReportDate('2026-13-01'), null);
  assert.equal(parseReportDate('not-a-date'), null);
  assert.equal(parseReportDate(''), null);
  assert.equal(parseReportDate(null), null);
});

test('errorHandler maps Mongoose ValidationError to HTTP 400 with field map', () => {
  const err = {
    name: 'ValidationError',
    errors: {
      itemName: { message: 'Item name is required.' },
      location: { message: 'Location is required.' },
    },
  };
  const res = createMockRes();
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'Item name is required.');
  assert.deepEqual(res.body.fields, {
    itemName: 'Item name is required.',
    location: 'Location is required.',
  });
});

test('errorHandler maps CastError ObjectId to HTTP 400', () => {
  const err = { name: 'CastError', kind: 'ObjectId' };
  const res = createMockRes();
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'Invalid report ID format.');
});

test('errorHandler respects custom err.status (e.g. CORS 403)', () => {
  const err = Object.assign(new Error('Origin denied'), { status: 403 });
  const res = createMockRes();
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.error, 'Origin denied');
});

test('notFoundHandler returns HTTP 404 JSON', () => {
  const res = createMockRes();
  notFoundHandler({ method: 'GET', originalUrl: '/api/unknown' }, res);
  assert.equal(res.statusCode, 404);
  assert.match(res.body.error, /GET \/api\/unknown/);
});
