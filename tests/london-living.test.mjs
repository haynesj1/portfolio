// The built London Living page with no public address configured: the recording variant only (spec section 6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import { demoState, demoButtonLabel, demoRecording, sampleProfileUrl } from "../src/demo.mjs";
import { LONDON_LIVING_URL } from "../src/data/london-living.mjs";

const file = 'dist/projects/london-living/index.html';
test('no address configured: no start button, no full-screen link, no coming-soon note, no iframe', { skip: !existsSync(file) && 'run npm run build first' }, () => {
  const html = readFileSync(file, 'utf8');
  assert.ok(!html.includes('Start the demo'));
  assert.ok(!html.includes('Open full screen'));
  assert.ok(!/coming soon/i.test(html));
  assert.ok(!/<iframe/.test(html));
});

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

const code = readFileSync(new URL('../src/demo-client.mjs', import.meta.url), 'utf8').replace('export function', 'function').replaceAll('export const', 'const');
const shell = (inner) => `<!doctype html><html lang="en"><body><div class="demo-block"><div class="demo-frame"><div data-poster><button type="button" data-start>Start</button></div><div data-live hidden>${inner}</div><div data-failed hidden role="alert"><p>The demo did not load.</p></div></div></div></body></html>`;
const candidates = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
let browser;
async function open(html, timeout = 10000) {
  const executablePath = candidates.find((p) => existsSync(p));
  browser ??= await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : { args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const requests = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('about:') || url.startsWith('data:')) return route.continue();
    requests.push(url);
    if (url.includes('ok-embed')) return route.fulfill({ contentType: 'text/html', body: "<p>demo</p><script>parent.postMessage({ type: 'demo-ready' }, '*')</script>" });
    if (url.includes('blocked')) return;
    return route.abort();
  });
  await page.setContent(html);
  await page.evaluate(`${code}; document.querySelectorAll('.demo-block').forEach((b) => initDemo(b, ${timeout}));`);
  return { page, requests };
}
test.after(async () => { await browser?.close(); });
test('embed: a loading status shows until the frame says it is ready', async () => {
  const html = shell('<iframe title="T" data-media data-src="https://example.test/ok-embed"></iframe><p data-loading role="status">Loading London Living…</p>');
  const { page } = await open(html);
  await page.click('[data-start]');
  await page.waitForSelector('[data-loading][hidden]', { state: 'attached', timeout: 3000 });
  await page.close();
});
test('embed: after a failure the recording can be played from the failure state', async () => {
  const html = shell('<iframe title="T" data-media data-src="https://example.test/blocked"></iframe><p data-loading role="status">Loading</p>')
    .replace('<p>The demo did not load.</p>', '<button type="button" data-recording-play>Play recording</button><video controls hidden data-recording data-src="https://example.test/rec.mp4"></video><a href="#">Open full screen</a>');
  const { page, requests } = await open(html, 300);
  await page.click('[data-start]');
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 3000 });
  assert.equal(await page.isHidden('[data-loading]'), true);
  assert.equal(requests.some((u) => u.includes('rec.mp4')), false);
  await page.click('[data-recording-play]');
  assert.equal(await page.getAttribute('video', 'src'), 'https://example.test/rec.mp4');
  await page.close();
});
