import test from 'node:test';
import assert from 'node:assert/strict';
import { demoState, demoButtonLabel, safeEmbedUrl } from '../src/demo.mjs';
import { PROJECTS } from '../src/data/projects.mjs';

test('no demo data is a placeholder', () => {
  assert.equal(demoState(null), 'placeholder');
  assert.equal(demoState(undefined), 'placeholder');
  assert.equal(demoState({ kind: 'video' }), 'placeholder');
});
test('a recording needs a source, an embed needs a url and a title', () => {
  assert.equal(demoState({ kind: 'recording' }), 'placeholder');
  assert.equal(demoState({ kind: 'recording', src: '/a.mp4' }), 'recording');
  assert.equal(demoState({ kind: 'embed', url: '/x/' }), 'placeholder');
  assert.equal(demoState({ kind: 'embed', url: '/x/', title: 'T' }), 'embed');
});
test('button labels', () => {
  assert.equal(demoButtonLabel('recording'), 'Play recording');
  assert.equal(demoButtonLabel('embed'), 'Try it');
});
test('embed urls: same-origin paths and https only', () => {
  assert.equal(safeEmbedUrl('/example-embed.svg'), '/example-embed.svg');
  assert.equal(safeEmbedUrl('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeEmbedUrl('http://example.com'), null);
  assert.equal(safeEmbedUrl('//evil.example'), null);
  assert.equal(safeEmbedUrl('javascript:alert(1)'), null);
  assert.equal(safeEmbedUrl(undefined), null);
});
test('no real demo is added yet: every project is a placeholder', () => {
  for (const p of PROJECTS) assert.equal(demoState(p.demoSpec), 'placeholder');
});
