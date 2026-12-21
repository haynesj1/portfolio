// The parts of scripts/journeys.mjs that need no browser (screen names, the picture limits, the request
// filter's rule), and the shape of .github/workflows/screens.yml (decision 0027, answer 1a). No Chrome needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  MAX_BYTES, MAX_FILES, WIDTHS, allowRequest, checkLimits, checkPlan, pictureName, planScreens, projectSlugs, screenName, summarize,
} from './journeys.mjs';
import { PROJECTS } from '../src/data/projects.mjs';

const ROOT = new URL('../', import.meta.url);

test('screen names are short and stable', () => {
  assert.equal(screenName('/'), 'home');
  assert.equal(screenName('/about/'), 'about');
  assert.equal(screenName('/contact/'), 'contact');
  assert.equal(screenName('/projects/london-living/'), 'project-london-living');
  assert.equal(screenName('/projects/clear80/'), 'project-clear80');
  assert.equal(pictureName('project-clear80', 375), 'project-clear80-375.png');
});
test('a path outside the journey has no screen name', () => {
  for (const p of ['/blog/', '/example-project/', '/projects/', '/projects/a/b/', '/projects/Bad_Name/', '/about', 'about/']) {
    assert.throws(() => screenName(p), /not a journey page/, p);
  }
});

test('project pages are read from src/pages/projects file names', () => {
  const files = ['the-island.astro', 'clear80.astro', 'development-system.mdx', 'notes/index.md', '_draft.astro', '[slug].astro', 'README.txt', 'x.astro.bak'];
  assert.deepEqual(projectSlugs(files), ['clear80', 'development-system', 'notes', 'the-island']);
});
test('the site as built plans 9 screens and 18 pictures, one page per project card', () => {
  const slugs = projectSlugs(readdirSync(new URL('src/pages/projects/', ROOT)));
  assert.deepEqual(slugs, PROJECTS.map((p) => p.slug).sort());
  const plan = planScreens(slugs);
  assert.deepEqual(plan.map((p) => p.screen), ['home', ...slugs.map((s) => `project-${s}`), 'about', 'contact']);
  assert.deepEqual(plan[0], { screen: 'home', path: '/' });
  assert.deepEqual(checkPlan(plan), []);
  assert.equal(plan.length * WIDTHS.length, 18);
  assert.deepEqual(WIDTHS, [375, 1280]);
});
test('a plan over 40 pictures, or with a repeated name, is refused before any picture is taken', () => {
  const many = planScreens(Array.from({ length: 18 }, (_, i) => `p${i}`)); // 21 screens, 42 pictures
  assert.match(checkPlan(many).join(), /42 pictures planned, more than 40/);
  const twice = [{ screen: 'home', path: '/' }, { screen: 'home', path: '/' }];
  assert.match(checkPlan(twice).join(), /share a screen name/);
});

// ---- The limits: at most 40 files, each at most 2 MB, every screen at both widths ----
const plan = planScreens(['a', 'b']);
const full = () => plan.flatMap((p) => WIDTHS.map((w) => ({ name: pictureName(p.screen, w), bytes: 1000 })));

test('limits: a full set of small pictures passes', () => assert.deepEqual(checkLimits(full(), plan), []));
test('limits: 2,000,000 bytes passes and one byte more fails', () => {
  const files = full();
  files[0].bytes = MAX_BYTES;
  assert.deepEqual(checkLimits(files, plan), []);
  files[0].bytes = MAX_BYTES + 1;
  assert.deepEqual(checkLimits(files, plan), [`home-375.png: ${MAX_BYTES + 1} bytes, more than 2000000`]);
});
test('limits: more than 40 files fails', () => {
  const big = planScreens(Array.from({ length: 18 }, (_, i) => `p${i}`));
  const files = big.flatMap((p) => WIDTHS.map((w) => ({ name: pictureName(p.screen, w), bytes: 1 })));
  assert.equal(files.length, 42);
  assert.ok(checkLimits(files, big).includes('42 files, more than 40'));
  assert.equal(MAX_FILES, 40);
});
test('limits: a missing width, a stray file and an empty picture each fail', () => {
  assert.deepEqual(checkLimits(full().filter((f) => f.name !== 'about-1280.png'), plan), ['about-1280.png: missing']);
  assert.deepEqual(checkLimits([...full(), { name: 'notes.txt', bytes: 5 }], plan), ['notes.txt: not a planned <screen>-<width>.png']);
  assert.deepEqual(checkLimits([...full(), { name: 'home-800.png', bytes: 5 }], plan), ['home-800.png: not a planned <screen>-<width>.png']);
  const files = full();
  files[2].bytes = 0;
  assert.deepEqual(checkLimits(files, plan), [`${files[2].name}: empty`]);
});

// ---- The request filter: only the preview server itself ----
const ORIGIN = 'http://127.0.0.1:4567';
test('the filter allows the preview server, data: URLs and its own blob: URLs', () => {
  for (const u of [`${ORIGIN}/`, `${ORIGIN}/projects/london-living/`, `${ORIGIN}/_astro/x.css?v=1#top`, 'ws://127.0.0.1:4567/', 'data:image/png;base64,AA==', `blob:${ORIGIN}/0f0c`]) {
    assert.equal(allowRequest(u, ORIGIN), true, u);
  }
});
test('the filter blocks every other host, port and scheme', () => {
  for (const u of [
    'https://example.com/', 'https://london-living.example/app', 'https://raw.githubusercontent.com/x', 'https://www.linkedin.com/in/x/',
    'http://localhost:4567/', 'https://127.0.0.1:4567/', 'http://127.0.0.1:4568/', 'http://127.0.0.1/', 'http://[::1]:4567/',
    'http://127.0.0.1.example.com:4567/', 'http://127.0.0.1:4567@example.com/', 'http://user:pw@127.0.0.1:4567/',
    'wss://127.0.0.1:4567/', 'ws://example.com/', 'blob:https://example.com/0f0c', 'ftp://127.0.0.1:4567/', 'file:///etc/hosts',
    'chrome-extension://abc/x.js', 'not a url', '',
  ]) {
    assert.equal(allowRequest(u, ORIGIN), false, u);
  }
});
test('the filter allows nothing when the origin is not 127.0.0.1 over http', () => {
  for (const o of ['http://localhost:4567', 'https://127.0.0.1:4567', 'http://example.com', 'nonsense']) {
    assert.equal(allowRequest(`${o}/`, o), false, o);
  }
});
test('stats count passed and failed steps as Playwright does', () => {
  assert.deepEqual(summarize([{ ok: true }, { ok: false }, { ok: true }]), { expected: 2, unexpected: 1, skipped: 0, flaky: 0 });
  assert.deepEqual(summarize([]), { expected: 0, unexpected: 0, skipped: 0, flaky: 0 });
});

// ---- .github/workflows/screens.yml keeps answer 1a's shape ----
// Read line by line, as london-living-app's screens-workflow.spec.ts does: lines without comments or blanks,
// as [indent, text]. Returns the problems found; none means the shape holds.
function workflowProblems(raw) {
  const problems = [];
  const fail = (m) => problems.push(m);
  const L = raw.split('\n')
    .map((l) => l.replace(/(^|\s)#.*$/, '').trimEnd())
    .filter((l) => l.trim() !== '')
    .map((l) => [l.length - l.trimStart().length, l.trim()]);
  const block = (key, indent, from = L) => {
    const i = from.findIndex(([n, t]) => n === indent && t === `${key}:`);
    if (i < 0) return [];
    const end = from.findIndex(([n], j) => j > i && n <= indent);
    return from.slice(i + 1, end < 0 ? undefined : end);
  };
  const children = (lines) => {
    if (!lines.length) return [];
    const top = Math.min(...lines.map(([n]) => n));
    return lines.filter(([n]) => n === top).map(([, t]) => t);
  };
  const jobs = children(block('jobs', 0));
  const job = jobs.length === 1 ? block(jobs[0].replace(/:$/, ''), 2, block('jobs', 0)) : [];
  const steps = [];
  for (const [n, t] of block('steps', 4, job)) {
    if (n === 6 && t.startsWith('- ')) steps.push([t.slice(2)]);
    else steps.at(-1)?.push(t);
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const text = L.map(([, t]) => t).join('\n');

  // Started only by hand, with at most one optional string input, used only in the artifact's name.
  if (!same(children(block('on', 0)), ['workflow_dispatch:'])) fail('on: must be workflow_dispatch alone');
  const inputs = block('inputs', 4, block('workflow_dispatch', 2, block('on', 0)));
  const names = children(inputs);
  if (names.length > 1) fail('more than one input');
  if (names.length === 1 && !inputs.some(([, t]) => t === 'type: string')) fail('the input is not a string');
  if (L.some(([, t]) => t.includes('inputs.') && !/^name: \$\{\{.*'screens-\{0\}'.*'screens' \}\}$/.test(t))) fail('an input is used outside the artifact name');

  // Reads the repository and nothing more; no secret and no token anywhere.
  if (!same(children(block('permissions', 0)), ['contents: read'])) fail('permissions must be exactly contents: read');
  if (L.filter(([, t]) => t.startsWith('permissions:')).length !== 1) fail('a second permissions block');
  if (raw.includes('secrets.')) fail('names a secret');
  if (/token/i.test(text)) fail('a token is named');
  if (jobs.length !== 1) fail('one job only');
  if (!job.some(([n, t]) => n === 4 && /^runs-on: ubuntu-/.test(t))) fail('runs-on must be a GitHub-hosted ubuntu runner');

  // A 10-minute limit; a newer start on the same ref cancels the older run.
  const limits = L.filter(([, t]) => t.startsWith('timeout-minutes:')).map(([, t]) => Number(t.split(':')[1]));
  if (!job.some(([n, t]) => n === 4 && t.startsWith('timeout-minutes:'))) fail('the job has no timeout-minutes');
  if (limits.some((m) => !(m > 0 && m <= 10))) fail('timeout-minutes over 10');
  const c = block('concurrency', 0).map(([, t]) => t);
  if (!c.find((t) => t.startsWith('group:'))?.includes('github.ref')) fail('concurrency is not keyed by github.ref');
  if (!c.includes('cancel-in-progress: true')) fail('cancel-in-progress is not true');

  // Exactly these steps, in order: checkout, setup-node 22, npm ci, the build, the script, one upload.
  const kinds = steps.map((s) => s.find((t) => t.startsWith('uses:') || t.startsWith('run:')) ?? '?');
  const want = ['uses: actions/checkout@v4', 'uses: actions/setup-node@v4', 'run: npm ci', 'run: npm run build', 'run: node scripts/journeys.mjs', 'uses: actions/upload-artifact@v4'];
  if (!same(kinds, want)) fail(`steps are ${kinds.join(' | ')}`);
  if (steps.some((s) => s.filter((t) => t.startsWith('uses:') || t.startsWith('run:')).length !== 1)) fail('a step both uses and runs');
  const step = (action) => steps.filter((s) => s.some((t) => t.startsWith(`uses: ${action}@`)));
  const checkout = step('actions/checkout')[0] ?? [];
  if (!checkout.includes('persist-credentials: false')) fail('checkout keeps credentials');
  const node = step('actions/setup-node')[0] ?? [];
  if (!node.some((t) => /^node-version: '?22'?$/.test(t))) fail('setup-node is not Node 22');
  for (const s of steps) {
    for (const t of s) {
      if (t.startsWith('name:')) continue;
      if (/\bgit\s+push\b|\bgh\s|wrangler|deploy|publish|release|\bcurl\b|\bwget\b|playwright\s+install/i.test(t)) fail(`forbidden command: ${t}`);
    }
  }

  // One upload of exactly the pictures folder and the results file, always, kept 14 days.
  const uploads = step('actions/upload-artifact');
  const upload = uploads[0] ?? [];
  if (uploads.length !== 1) fail('not exactly one upload');
  if (!upload.includes('if: always()')) fail('the upload is not if: always()');
  if (!upload.includes('retention-days: 14')) fail('retention-days is not 14');
  if (upload.filter((t) => /^name: \$\{\{.*'screens-\{0\}'.*'screens' \}\}$/.test(t)).length !== 1) fail('the artifact is not named screens or screens-<sha>');
  const at = upload.indexOf('path: |');
  const paths = [];
  if (at >= 0) for (const t of upload.slice(at + 1)) { if (t.includes(':')) break; paths.push(t); }
  if (!same(paths, ['test-results/screens/', 'test-results/screens-results.json'])) fail(`uploads ${paths.join(', ') || 'no path list'}`);
  return problems;
}

const WORKFLOW = readFileSync(fileURLToPath(new URL('.github/workflows/screens.yml', ROOT)), 'utf8');

test('screens.yml has the shape of answer 1a', () => assert.deepEqual(workflowProblems(WORKFLOW), []));

// Each broken copy changes one thing; the check must find a problem in every one.
const BROKEN = {
  'a push trigger': ['on:\n  workflow_dispatch:', 'on:\n  push:\n  workflow_dispatch:'],
  'a pull_request trigger': ['on:\n  workflow_dispatch:', 'on:\n  pull_request:\n  workflow_dispatch:'],
  'a second input': ['        type: string\n', '        type: string\n      ref:\n        type: string\n'],
  'an input used in a step': ['run: npm ci', 'run: npm ci ${{ inputs.sha }}'],
  'write permission': ['  contents: read', '  contents: write'],
  'an extra permission': ['  contents: read', '  contents: read\n  actions: read'],
  'a job-level permissions block': ['    timeout-minutes: 10\n', '    timeout-minutes: 10\n    permissions:\n      contents: read\n'],
  'a secret': ['CHROME_PATH: /usr/bin/google-chrome', 'CHROME_PATH: ${{ secrets.CHROME }}'],
  'the run token': ['CHROME_PATH: /usr/bin/google-chrome', 'CHROME_PATH: /usr/bin/google-chrome\n          GH_TOKEN: ${{ github.token }}'],
  'credentials kept by checkout': ['persist-credentials: false', 'persist-credentials: true'],
  'a self-hosted runner': ['runs-on: ubuntu-24.04', 'runs-on: self-hosted'],
  'a 15-minute limit': ['timeout-minutes: 10', 'timeout-minutes: 15'],
  'no limit': ['    timeout-minutes: 10\n', ''],
  'no cancel': ['cancel-in-progress: true', 'cancel-in-progress: false'],
  'a group not keyed by ref': ['group: screens-${{ github.ref }}', 'group: screens'],
  'a push step': ['run: node scripts/journeys.mjs', 'run: node scripts/journeys.mjs && git push'],
  'a deploy step': ['run: npm run build', 'run: npm run build && npx wrangler pages deploy dist'],
  'a downloaded browser': ['run: npm ci', 'run: npm ci && npx playwright install chromium'],
  'a third-party action': ['      - name: Install\n', '      - uses: someone/action@v1\n\n      - name: Install\n'],
  'Node 20': ["node-version: '22'", "node-version: '20'"],
  'no build step': ['      - name: Build\n        run: npm run build\n\n', ''],
  'the upload not always': ['        if: always()\n', ''],
  'a 90-day artifact': ['retention-days: 14', 'retention-days: 90'],
  'a fixed artifact name': ["name: ${{ inputs.sha != '' && format('screens-{0}', inputs.sha) || 'screens' }}", 'name: pictures'],
  'an extra upload path': ['            test-results/screens-results.json\n', '            test-results/screens-results.json\n            dist/\n'],
  'the whole results folder': ['            test-results/screens/\n            test-results/screens-results.json\n', '            test-results/\n'],
  'a second upload': ['          retention-days: 14\n', '          retention-days: 14\n\n      - uses: actions/upload-artifact@v4\n        with:\n          name: more\n          path: dist/\n'],
  'a second job': ['jobs:\n', 'jobs:\n  other:\n    runs-on: ubuntu-24.04\n    steps:\n      - run: echo hi\n'],
};
for (const [what, [from, to]] of Object.entries(BROKEN)) {
  test(`the shape check fails on a broken copy: ${what}`, () => {
    assert.ok(WORKFLOW.includes(from), `the test's text to replace is not in screens.yml: ${JSON.stringify(from)}`);
    const broken = WORKFLOW.replace(from, to);
    assert.notEqual(broken, WORKFLOW);
    assert.notDeepEqual(workflowProblems(broken), [], what);
  });
}
