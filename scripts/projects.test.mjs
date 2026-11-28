import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS, CASE_STUDY_SECTIONS, nextProject, codeLink } from '../src/data/projects.mjs';

test('six projects in the spec order', () => {
  assert.deepEqual(PROJECTS.map((p) => p.slug), ['london-living', 'the-island', 'goals-assistant', 'kindle-daily', 'clear80', 'development-system']);
});
test('the two private projects never get a code link', () => {
  for (const s of ['goals-assistant', 'clear80']) {
    const p = PROJECTS.find((x) => x.slug === s);
    assert.equal(p.codeAllowed, false);
    assert.equal(codeLink({ ...p, codeUrl: 'https://example.com' }), null);
  }
});
test('a code link needs both permission and a URL', () => {
  assert.equal(codeLink({ codeAllowed: true, codeUrl: null }), null);
  assert.equal(codeLink({ codeAllowed: true, codeUrl: 'https://x' }), 'https://x');
});
test('next project wraps to the first', () => {
  assert.equal(nextProject('london-living').slug, 'the-island');
  assert.equal(nextProject('development-system').slug, 'london-living');
});
test('case study has six sections', () => assert.equal(CASE_STUDY_SECTIONS.length, 6));
