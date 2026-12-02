import test from 'node:test';
import assert from 'node:assert/strict';
import { loadStatus, validateStatus, applyStatus, statusLine } from '../src/lib/status.mjs';
import { PROJECTS } from '../src/data/projects.mjs';

const ids = PROJECTS.map((p) => p.slug);
const now = new Date('2026-12-02T10:00:00Z');
const fresh = {
  version: 1, generated: '2026-12-01',
  projects: [
    { id: 'the-island', percent: 72, updated: '2026-11-26', title: 'LEAK', issues: [1] },
    { id: 'development-system', updated: '2026-11-30' },
    { id: 'secret-project', percent: 5, updated: '2026-11-30' },
  ],
};
const ok = (body) => async () => ({ ok: true, status: 200, json: async () => body });

test('fresh file: known ids kept, unknown ids and extra fields dropped', async () => {
  const { byId, warning } = await loadStatus({ ids, fetchImpl: ok(fresh), now });
  assert.equal(warning, null);
  assert.deepEqual([...byId.keys()], ['the-island', 'development-system']);
  assert.deepEqual(byId.get('the-island'), { percent: 72, updated: '2026-11-26' });
  assert.deepEqual(byId.get('development-system'), { updated: '2026-11-30' });
});
test('stale file (older than 14 days) is not used', async () => {
  const { byId, warning } = await loadStatus({ ids, fetchImpl: ok({ ...fresh, generated: '2026-11-17' }), now });
  assert.equal(byId.size, 0);
  assert.match(warning, /stale/);
  assert.equal((await loadStatus({ ids, fetchImpl: ok({ ...fresh, generated: '2026-11-18' }), now })).byId.size, 2);
});
test('missing file (404) falls back with a warning', async () => {
  const { byId, warning } = await loadStatus({ ids, fetchImpl: async () => ({ ok: false, status: 404 }), now });
  assert.equal(byId.size, 0);
  assert.match(warning, /missing/);
});
test('unreadable file (network error, bad JSON) falls back with a warning', async () => {
  for (const fetchImpl of [async () => { throw new Error('offline'); }, async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad'); } })]) {
    const { byId, warning } = await loadStatus({ ids, fetchImpl, now });
    assert.equal(byId.size, 0);
    assert.match(warning, /unreadable/);
  }
});
test('malformed shapes are rejected', () => {
  const bad = [
    null, [], { version: 2, generated: '2026-12-01', projects: [] },
    { version: 1, generated: 'yesterday', projects: [] },
    { version: 1, generated: '2026-12-01', projects: {} },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', percent: 101, updated: '2026-11-30' }] },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', percent: 50.5, updated: '2026-11-30' }] },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', percent: '50', updated: '2026-11-30' }] },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', percent: 50 }] },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', updated: '2026-13-45' }] },
    { version: 1, generated: '2026-12-01', projects: [{ id: 'clear80', updated: '2026-11-31' }] },
    { version: 1, generated: '2026-02-30', projects: [] },
  ];
  for (const b of bad) assert.equal(validateStatus(b, ids, '2026-12-02').ok, false, JSON.stringify(b));
});
test('applyStatus: live projects get the file values, others keep the fixed status', () => {
  const byId = new Map([['the-island', { percent: 72, updated: '2026-11-26' }]]);
  const out = applyStatus(PROJECTS, byId);
  const island = out.find((p) => p.slug === 'the-island');
  assert.deepEqual([island.live, island.percent, island.updated], [true, 72, '2026-11-26']);
  const other = out.find((p) => p.slug === 'clear80');
  assert.deepEqual([other.live, other.percent, other.updated, other.status], [false, null, '2026-11-27', 'In build']);
});
test('statusLine wording', () => {
  assert.equal(statusLine({ live: true, percent: 72, updated: '2026-11-26' }), '72% of its 2026 scope · updated 26 November');
  assert.equal(statusLine({ live: true, percent: null, updated: '2026-11-30' }), 'updated 30 November');
  assert.equal(statusLine({ live: false, percent: null, updated: '2026-11-27' }), 'updated 27 November');
  assert.equal(statusLine({ live: true, percent: 0, updated: '2026-01-05' }), '0% of its 2026 scope · updated 5 January');
});
