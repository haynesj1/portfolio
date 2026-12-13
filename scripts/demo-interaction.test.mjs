// Browser tests of the demo block's client behaviour. The markup mirrors src/components/Demo.astro (same data attributes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const code = readFileSync(new URL('../src/demo-client.mjs', import.meta.url), 'utf8').replace('export function', 'function').replaceAll('export const', 'const');
const shell = (inner, kind) => `<!doctype html><html lang="en"><body>
<div class="demo-block" data-demo="${kind}"><div class="demo-frame">
<div data-poster><button type="button" data-start>Start</button></div>
<div data-live hidden>${inner}</div>
<div data-failed hidden role="alert"><p>The demo did not load.</p></div></div>
${kind === 'recording' ? '<button type="button" data-pause hidden>Pause</button>' : ''}</div></body></html>`;

let browser;
// Browser lookup: CHROME_PATH, then the sandbox's Chromium, then system Chrome (present on the CI runner), then Playwright's own download.
const candidates = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const launch = () => {
  const executablePath = candidates.find((p) => existsSync(p));
  return chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : { args: ['--no-sandbox'] });
};
async function open(html, timeout = 10000) {
  browser ??= await launch();
  const page = await browser.newPage();
  const requests = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('about:') || url.startsWith('data:')) return route.continue();
    requests.push(url);
    const readyPage = "<p>demo</p><script>parent.postMessage({ type: 'demo-ready' }, '*')</script>";
    if (url.includes('ok-embed')) return route.fulfill({ contentType: 'text/html', body: readyPage });
    if (url.includes('error-page')) return route.fulfill({ status: 404, contentType: 'text/html', body: '<p>Not found</p>' }); // loads, but is not the demo
    if (url.includes('blocked')) return; // never answers, so the frame never loads
    return route.abort();
  });
  await page.setContent(html);
  await page.evaluate(`${code}; window.__t = ${timeout}; document.querySelectorAll('.demo-block').forEach((b) => initDemo(b, window.__t));`);
  return { page, requests };
}
test.after(async () => { await browser?.close(); });

test('embed: nothing is requested until Enter on the button, then the frame loads', async () => {
  const { page, requests } = await open(shell('<iframe title="T" data-media data-src="https://example.test/ok-embed"></iframe>', 'embed'));
  assert.equal(await page.getAttribute('iframe', 'src'), null);
  assert.deepEqual(requests, []);
  await page.focus('[data-start]');
  await page.keyboard.press('Enter');
  assert.equal(await page.getAttribute('iframe', 'src'), 'https://example.test/ok-embed');
  assert.equal(await page.isHidden('[data-poster]'), true);
  assert.equal(await page.isVisible('[data-live]'), true);
  await page.waitForTimeout(300);
  assert.equal(await page.isHidden('[data-failed]'), true);
  await page.close();
});
test('embed: stays up after the time limit once the page has said it is ready', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/ok-embed"></iframe>', 'embed'), 500);
  await page.click('[data-start]');
  await page.waitForTimeout(1200);
  assert.equal(await page.isHidden('[data-failed]'), true);
  assert.equal(await page.isVisible('[data-live]'), true);
  await page.close();
});
test('embed: an error page that finishes loading still shows the failure state', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/error-page"></iframe>', 'embed'), 500);
  const loaded = page.evaluate(() => new Promise((resolve) => document.querySelector('iframe').addEventListener('load', resolve, { once: true })));
  await page.click('[data-start]');
  await loaded; // the frame's load event fired, and must not count as success
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 3000 });
  assert.equal(await page.isHidden('[data-live]'), true);
  await page.close();
});
test('embed: a request that is refused shows the failure state', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/refused"></iframe>', 'embed'), 500);
  await page.click('[data-start]');
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 3000 });
  await page.close();
});
test('embed: a ready message that does not come from the frame does not count', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/error-page"></iframe>', 'embed'), 800);
  await page.click('[data-start]');
  await page.evaluate(() => window.postMessage({ type: 'demo-ready' }, '*')); // from the page itself, not the frame
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 3000 });
  await page.close();
});
test('embed: Space also starts it', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/ok-embed"></iframe>', 'embed'));
  await page.focus('[data-start]');
  await page.keyboard.press('Space');
  assert.equal(await page.getAttribute('iframe', 'src'), 'https://example.test/ok-embed');
  await page.close();
});
test('embed: shows the failure state when it has not loaded in time', async () => {
  const { page } = await open(shell('<iframe title="T" data-media data-src="https://example.test/blocked"></iframe>', 'embed'), 300);
  await page.click('[data-start]');
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 3000 });
  assert.equal(await page.isHidden('[data-live]'), true);
  assert.equal(await page.isHidden('[data-start]'), true);
  await page.close();
});
test('recording: not loaded until pressed; pause button toggles; error shows the failure state', async () => {
  const { page, requests } = await open(shell('<video controls preload="none" data-media data-src="https://example.test/missing.mp4"></video>', 'recording'));
  assert.equal(await page.getAttribute('video', 'src'), null);
  assert.equal(await page.isHidden('[data-pause]'), true);
  assert.deepEqual(requests, []);
  await page.click('[data-start]');
  assert.equal(await page.getAttribute('video', 'src'), 'https://example.test/missing.mp4');
  assert.equal(await page.isVisible('[data-pause]'), true);
  await page.waitForSelector('[data-failed]:not([hidden])', { timeout: 5000 });
  assert.equal(await page.isHidden('[data-live]'), true);
  await page.close();
});
test('recording: pause button pauses and plays a video', async () => {
  const { page } = await open(shell('<video controls preload="none" data-media data-src="x"></video>', 'recording'));
  // Stub playback so no media file is needed.
  await page.evaluate(() => {
    const v = document.querySelector('video');
    let paused = true;
    Object.defineProperty(v, 'paused', { get: () => paused });
    v.play = () => { paused = false; v.dispatchEvent(new Event('play')); return Promise.resolve(); };
    v.pause = () => { paused = true; v.dispatchEvent(new Event('pause')); };
  });
  await page.click('[data-start]');
  await page.waitForFunction(() => document.querySelector('[data-pause]').textContent === 'Pause');
  await page.click('[data-pause]');
  assert.equal(await page.textContent('[data-pause]'), 'Play');
  await page.click('[data-pause]');
  assert.equal(await page.textContent('[data-pause]'), 'Pause');
  await page.close();
});
test('embed: a loading status shows until the frame says it is ready', async () => {
  const html = shell('<iframe title="T" data-media data-src="https://example.test/ok-embed"></iframe><p data-loading role="status">Loading London Living…</p>', 'embed');
  const { page } = await open(html);
  await page.click('[data-start]');
  await page.waitForSelector('[data-loading][hidden]', { state: 'attached', timeout: 3000 });
  await page.close();
});
test('embed: after a failure the recording can be played from the failure state', async () => {
  const html = shell('<iframe title="T" data-media data-src="https://example.test/blocked"></iframe><p data-loading role="status">Loading</p>', 'embed')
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
