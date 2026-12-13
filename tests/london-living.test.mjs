// The built London Living page with no public address configured: the recording variant only (spec section 6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const file = 'dist/projects/london-living/index.html';
test('no address configured: no start button, no full-screen link, no coming-soon note, no iframe', { skip: !existsSync(file) && 'run npm run build first' }, () => {
  const html = readFileSync(file, 'utf8');
  assert.ok(!html.includes('Start the demo'));
  assert.ok(!html.includes('Open full screen'));
  assert.ok(!/coming soon/i.test(html));
  assert.ok(!/<iframe/.test(html));
});
