import test from 'node:test';
import assert from 'node:assert/strict';
import { factsFor, PROJECTS } from '../src/data/projects.mjs';

test('supplied stack and dates are shown as given, not as placeholders', () => {
  const f = factsFor({ stack: ' Synthetic stack ', dates: 'Synthetic dates' });
  assert.deepEqual(f.stack, { text: 'Synthetic stack', supplied: true });
  assert.deepEqual(f.dates, { text: 'Synthetic dates', supplied: true });
});
test('missing, empty or non-string values fall back to the placeholder, never an empty dd', () => {
  for (const bad of [undefined, null, '', '   ', 5]) {
    const f = factsFor({ stack: bad, dates: bad });
    assert.deepEqual(f.stack, { text: 'Placeholder: to be supplied.', supplied: false });
    assert.equal(f.dates.supplied, false);
  }
});
test('each fact is independent', () => {
  const f = factsFor({ stack: 'Synthetic stack' });
  assert.equal(f.stack.supplied, true);
  assert.equal(f.dates.supplied, false);
});
test('the synthetic fixture placeholder is marked as synthetic', () => {
  assert.equal(factsFor({}, true).stack.text, 'Synthetic fixture text.');
});
test('the six real projects supply no invented wording yet', () => {
  for (const p of PROJECTS) assert.ok(!p.stack && !p.dates, p.slug);
});
