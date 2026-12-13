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

import { demoRecording, sampleProfileUrl } from '../src/demo.mjs';
import { LONDON_LIVING_URL } from '../src/data/london-living.mjs';
test('embed with no usable address falls back to the recording, or to a placeholder without one', () => {
  const rec = { src: '/r.mp4', transcript: 'T' };
  assert.equal(demoState({ kind: 'embed', url: null, title: 'T', recording: rec }), 'recording');
  assert.equal(demoState({ kind: 'embed', url: 'http://insecure.example', title: 'T', recording: rec }), 'recording');
  assert.equal(demoState({ kind: 'embed', url: null, title: 'T', recording: null }), 'placeholder');
  assert.equal(demoState({ kind: 'embed', url: 'https://ll.example/', title: 'T', recording: rec }), 'embed');
  assert.equal(demoRecording({ kind: 'embed', recording: rec }), rec);
  assert.equal(demoRecording({ kind: 'embed', recording: null }), null);
});
test('an embed can set its button label; the sample profile url is fixed', () => {
  assert.equal(demoButtonLabel('embed', { buttonLabel: 'Start the demo' }), 'Start the demo');
  assert.equal(sampleProfileUrl('https://ll.example/app'), 'https://ll.example/app?profile=sample');
  assert.equal(sampleProfileUrl('/x/?a=1'), '/x/?a=1&profile=sample');
  assert.equal(sampleProfileUrl('http://ll.example'), null);
});
test('London Living has no public address configured yet', () => {
  assert.equal(LONDON_LIVING_URL, null);
});
