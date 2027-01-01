// The site's core journey (docs/journeys/), followed on localhost and photographed at 375 and 1280 px
// (portfolio-ops decision 0027, build 2). Run after `npm run build`. It builds nothing itself: it serves dist/
// with `astro preview` on 127.0.0.1 on a free port, drives Chrome with the `playwright` library, and writes
//   test-results/screens/<screen>-<width>.png   one per page and width
//   test-results/screens-results.json           every step, picture and blocked request
// .github/workflows/screens.yml uploads exactly those two as the run's artifact.
// Every request to a host other than 127.0.0.1 is blocked, so a run tests only the branch's own build.
// Exits non-zero when a journey step fails, a page throws, or a picture limit is broken.
// CHROME_PATH picks the Chrome binary, as in scripts/quality.mjs; without it, the installed Google Chrome.
// It never uses a downloaded browser.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CASE_STUDY_SECTIONS, PROJECTS } from '../src/data/projects.mjs';
import { demoState } from '../src/demo.mjs';

export const HOST = '127.0.0.1';
export const WIDTHS = [375, 1280];
const HEIGHTS = { 375: 812, 1280: 800 };
export const MAX_FILES = 40;
export const MAX_BYTES = 2_000_000;
export const OUT = 'test-results';
export const SHOTS = join(OUT, 'screens');
export const RESULTS = join(OUT, 'screens-results.json');
const DIST = 'dist';
const PROJECT_PAGES = join('src', 'pages', 'projects');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// A request the run makes on purpose, to show that the filter is on. `.invalid` never resolves anywhere.
export const BLOCK_CHECK_URL = 'https://blocked-check.invalid/';

// The short, stable name of a page's pictures: `/` -> home, `/about/` -> about, `/contact/` -> contact,
// `/projects/<slug>/` -> project-<slug>. Any other path is not one of the journey's pages.
export function screenName(path) {
  const fixed = { '/': 'home', '/about/': 'about', '/contact/': 'contact' };
  if (fixed[path]) return fixed[path];
  const m = /^\/projects\/([^/]+)\/$/.exec(path);
  if (m && NAME.test(m[1])) return `project-${m[1]}`;
  throw new Error(`not a journey page: ${path}`);
}

export const pictureName = (screen, width) => `${screen}-${width}.png`;

// The project pages under src/pages/projects/, as slugs in a stable order. `x.astro`, `x.mdx`, `x.md` and
// `x/index.*` are pages; Astro skips names starting with `_`, and anything else (a dynamic `[slug]` route,
// a non-page file) is not a fixed page to photograph.
export function projectSlugs(entries) {
  const slugs = [];
  for (const e of entries) {
    const m = /^([^/]+?)(?:\.(?:astro|mdx|md)|\/index\.(?:astro|mdx|md))$/.exec(e);
    if (m && !m[1].startsWith('_') && NAME.test(m[1])) slugs.push(m[1]);
  }
  return [...new Set(slugs)].sort();
}

function readProjectPages(dir = PROJECT_PAGES) {
  const entries = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) for (const f of readdirSync(join(dir, e.name))) entries.push(`${e.name}/${f}`);
    else entries.push(e.name);
  }
  return projectSlugs(entries);
}

// Every page the run photographs, in the order of the journey: home, the projects, about, contact.
export function planScreens(slugs) {
  const paths = ['/', ...slugs.map((s) => `/projects/${s}/`), '/about/', '/contact/'];
  return paths.map((path) => ({ screen: screenName(path), path }));
}

// Problems with a plan before any picture is taken: the 40-file limit would be broken, or a name repeats.
export function checkPlan(plan, widths = WIDTHS) {
  const problems = [];
  const n = plan.length * widths.length;
  if (n > MAX_FILES) problems.push(`${n} pictures planned, more than ${MAX_FILES}`);
  const names = plan.map((p) => p.screen);
  if (new Set(names).size !== names.length) problems.push('two pages share a screen name');
  return problems;
}

// Problems with the pictures folder after a run. `files` is [{ name, bytes }]. Every file counts towards the
// limit of 40, each must be a planned `<screen>-<width>.png` of at most 2 MB (2,000,000 bytes) and not empty,
// and every planned screen must have both widths.
export function checkLimits(files, plan, widths = WIDTHS) {
  const problems = [];
  if (files.length > MAX_FILES) problems.push(`${files.length} files, more than ${MAX_FILES}`);
  const expected = new Set(plan.flatMap((p) => widths.map((w) => pictureName(p.screen, w))));
  for (const f of files) {
    if (!expected.has(f.name)) problems.push(`${f.name}: not a planned <screen>-<width>.png`);
    if (f.bytes > MAX_BYTES) problems.push(`${f.name}: ${f.bytes} bytes, more than ${MAX_BYTES}`);
    if (f.bytes === 0) problems.push(`${f.name}: empty`);
  }
  const have = new Set(files.map((f) => f.name));
  for (const name of expected) if (!have.has(name)) problems.push(`${name}: missing`);
  return problems;
}

// The request filter's rule. Only the preview server itself is allowed: http (or ws) on 127.0.0.1 at the
// origin's port. data: URLs are not requests to a host; a blob: URL is allowed only for that origin.
// Everything else (another host, localhost by name, another port, https) is blocked.
export function allowRequest(url, origin) {
  let u, o;
  try {
    u = new URL(url);
    o = new URL(origin);
  } catch {
    return false;
  }
  if (o.protocol !== 'http:' || o.hostname !== HOST) return false;
  if (u.protocol === 'data:') return true;
  if (u.protocol === 'blob:') return u.origin === o.origin;
  if (u.protocol !== 'http:' && u.protocol !== 'ws:') return false;
  return u.hostname === HOST && u.port === o.port && !u.username && !u.password;
}

// Counts in the shape of Playwright's JSON reporter's `stats`, so a reader of London's results reads these too.
export function summarize(steps) {
  const unexpected = steps.filter((s) => !s.ok).length;
  return { expected: steps.length - unexpected, unexpected, skipped: 0, flaky: 0 };
}

// ---- The run (needs a build and Chrome; nothing below runs under `npm test`) ----

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.on('error', reject);
    s.listen(0, HOST, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

// The project's own astro, as a direct child so that stopping it (or Ctrl-C) stops the server. `--ignore-lock`
// keeps it in the foreground: Astro otherwise moves `astro preview` to the background when it detects an AI
// agent, and refuses to start beside another preview server of the same folder.
function startPreview(port) {
  const child = spawn(join('node_modules', '.bin', 'astro'), ['preview', '--host', HOST, '--port', String(port), '--ignore-lock'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  const keep = (b) => { log = (log + b).slice(-4000); };
  child.stdout.on('data', keep);
  child.stderr.on('data', keep);
  return { child, log: () => log };
}

async function stopPreview(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((r) => child.once('exit', r));
  child.kill('SIGTERM');
  if (await Promise.race([exited.then(() => true), sleep(5000).then(() => false)])) return;
  child.kill('SIGKILL');
  await Promise.race([exited, sleep(2000)]);
}

async function waitForServer(base, server) {
  for (let i = 0; i < 60; i++) {
    if (server.child.exitCode !== null) throw new Error(`astro preview stopped (exit ${server.child.exitCode}): ${server.log()}`);
    try {
      const r = await fetch(base + '/');
      if (r.ok && (await r.text()).includes('<main')) return;
    } catch {}
    await sleep(500);
  }
  throw new Error(`astro preview did not answer on ${base}: ${server.log()}`);
}

function check(cond, message) {
  if (!cond) throw new Error(message);
}

async function run() {
  const started = Date.now();
  const steps = [];
  const pictures = [];
  const pageErrors = [];
  const siteFailures = [];
  const blocked = new Map();
  const errors = [];
  let plan = [];
  let base = null;

  rmSync(SHOTS, { recursive: true, force: true });
  rmSync(RESULTS, { force: true });
  mkdirSync(SHOTS, { recursive: true });

  let server = null;
  let browser = null;
  try {
    if (!existsSync(join(DIST, 'index.html'))) throw new Error(`no ${DIST}/index.html: run npm run build first`);
    plan = planScreens(readProjectPages());
    const planProblems = checkPlan(plan);
    if (planProblems.length) throw new Error(planProblems.join('; '));
    for (const { path } of plan) {
      const file = path === '/' ? 'index.html' : join(path.slice(1), 'index.html');
      if (!existsSync(join(DIST, file))) throw new Error(`${path} was not built (${DIST}/${file} is missing)`);
    }

    const port = await freePort();
    base = `http://${HOST}:${port}`;
    server = startPreview(port);
    await waitForServer(base, server);

    const { chromium } = await import('playwright');
    const chromePath = process.env.CHROME_PATH;
    browser = await chromium.launch({
      ...(chromePath ? { executablePath: chromePath } : { channel: 'chrome' }),
      // A second guard behind the request filter: no host name resolves inside this browser.
      args: [`--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE ${HOST}`],
    });

    for (const width of WIDTHS) {
      await journeys({ browser, base, width, plan, steps, pictures, pageErrors, siteFailures, blocked });
    }
  } catch (e) {
    errors.push(String(e?.stack || e));
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await stopPreview(server.child);
  }

  const files = existsSync(SHOTS)
    ? readdirSync(SHOTS).map((name) => ({ name, bytes: statSync(join(SHOTS, name)).size }))
    : [];
  const limits = {
    maxFiles: MAX_FILES,
    maxBytes: MAX_BYTES,
    files: files.length,
    largest: Math.max(0, ...files.map((f) => f.bytes)),
    problems: plan.length ? checkLimits(files, plan) : [],
  };
  for (const p of pictures) p.bytes = files.find((f) => f.name === p.file.slice('screens/'.length))?.bytes ?? 0;

  const stats = summarize(steps);
  const ok = errors.length === 0 && stats.unexpected === 0 && pageErrors.length === 0 && siteFailures.length === 0 && limits.problems.length === 0 && steps.length > 0;
  const results = {
    version: 1,
    tool: 'scripts/journeys.mjs',
    journeys: 'docs/journeys/',
    ok,
    startTime: new Date(started).toISOString(),
    duration: Date.now() - started,
    base,
    widths: WIDTHS,
    stats,
    steps,
    pictures,
    pageErrors,
    siteFailures,
    blocked: [...blocked.entries()].map(([url, count]) => ({ url, count })),
    limits,
    errors,
  };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(RESULTS, JSON.stringify(results, null, 2) + '\n');
  report(results);
  return ok;
}

function report(r) {
  for (const s of r.steps) console.log(`${s.ok ? 'ok  ' : 'FAIL'} ${String(s.width).padStart(4)} ${s.journey}: ${s.name}${s.ok ? '' : `\n       ${s.error}`}`);
  for (const p of r.pictures) console.log(`picture ${p.file} ${(p.bytes / 1024).toFixed(0)} KB`);
  for (const e of r.pageErrors) console.error(`page error at ${e.width} px on ${e.path}: ${e.message}`);
  for (const f of r.siteFailures) console.error(`site request failed at ${f.width} px: ${f.url} (${f.why})`);
  for (const b of r.blocked) console.log(`blocked ${b.url} (${b.count})`);
  for (const p of r.limits.problems) console.error(`limit: ${p}`);
  for (const e of r.errors) console.error(`error: ${e}`);
  console.log(`${r.ok ? 'PASS' : 'FAIL'}: ${r.stats.expected} steps passed, ${r.stats.unexpected} failed; ${r.limits.files} pictures, largest ${(r.limits.largest / 1024).toFixed(0)} KB; ${(r.duration / 1000).toFixed(1)} s`);
}

async function journeys({ browser, base, width, plan, steps, pictures, pageErrors, siteFailures, blocked }) {
  const ctx = await browser.newContext({
    viewport: { width, height: HEIGHTS[width] },
    hasTouch: width < 768,
    serviceWorkers: 'block', // a service worker's requests would pass the filter below unseen
  });
  ctx.setDefaultTimeout(10_000);
  await ctx.route('**/*', (route) => {
    const url = route.request().url();
    if (allowRequest(url, base)) return route.continue();
    if (url !== BLOCK_CHECK_URL) blocked.set(url, (blocked.get(url) ?? 0) + 1);
    return route.abort('blockedbyclient');
  });
  await ctx.routeWebSocket(() => true, (ws) => {
    if (allowRequest(ws.url(), base)) return ws.connectToServer();
    blocked.set(ws.url(), (blocked.get(ws.url()) ?? 0) + 1);
    return ws.close();
  });
  const page = await ctx.newPage();
  const here = () => { try { return new URL(page.url()).pathname; } catch { return page.url(); } };
  page.on('pageerror', (e) => pageErrors.push({ width, path: here(), message: String(e?.message || e) }));
  page.on('response', (r) => {
    if (r.url().startsWith(base) && r.status() >= 400) siteFailures.push({ width, url: r.url().slice(base.length), why: `HTTP ${r.status()}` });
  });
  page.on('requestfailed', (r) => {
    const why = r.failure()?.errorText ?? 'failed';
    // ERR_ABORTED is the journey leaving a page while it still loads, not a fault of the site.
    if (r.url().startsWith(base) && why !== 'net::ERR_ABORTED') siteFailures.push({ width, url: r.url().slice(base.length), why });
  });

  const step = async (journey, name, fn) => {
    const t = Date.now();
    try {
      await fn();
      steps.push({ journey, width, name, ok: true, ms: Date.now() - t });
    } catch (e) {
      steps.push({ journey, width, name, ok: false, ms: Date.now() - t, error: String(e?.message || e).split('\n')[0] });
    }
  };

  const open = async (path) => {
    const res = await page.goto(base + path, { waitUntil: 'load' });
    check(res && res.ok(), `${path} answered HTTP ${res?.status()}`);
  };

  // Checks every journey page shares, then a full-page picture. A page the journey failed to reach is opened
  // by its address, so its pictures are still taken (the failed step is already recorded). Lazy images are
  // scrolled into view first so the picture shows them, and the page is put back at the top.
  const shoot = async (path) => {
    const screen = screenName(path);
    if (here() !== path) await open(path);
    check(await page.locator('main h1').first().isVisible(), `${path}: no visible h1`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 0, `${path}: sideways scroll of ${overflow} px at ${width} px`);
    check(await page.locator('footer a[href="/contact/"]').count() > 0, `${path}: no footer link to /contact/`);
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
      window.scrollTo(0, 0);
      await document.fonts.ready;
    });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const file = pictureName(screen, width);
    await page.screenshot({ path: join(SHOTS, file), fullPage: true, animations: 'disabled' });
    pictures.push({ file: `screens/${file}`, screen, width, path });
  };

  const slugs = plan.filter((p) => p.path.startsWith('/projects/')).map((p) => p.path.split('/')[2]);
  const order = PROJECTS.map((p) => p.slug);

  // 1. Land: the home page answers, says who and what above the fold, and the filter is on.
  await step('1-land', 'the home page opens with its heading and intro on the first screen', async () => {
    await open('/');
    check(await page.locator('main h1').first().isVisible(), 'no visible h1');
    check(await page.locator('section.intro').isVisible(), 'no intro section');
    const top = await page.locator('section.intro').evaluate((el) => el.getBoundingClientRect().top);
    check(top < HEIGHTS[width], 'the intro is below the first screen');
    // Spec section 3: at 375 px "the first card row peeking in" above the fold.
    if (width === 375) {
      const card = await page.locator('ul.cards > li.card').first().evaluate((el) => el.getBoundingClientRect().top);
      check(card < HEIGHTS[width], `the first card starts ${Math.round(card)} px down, below the first screen`);
    }
  });
  await step('1-land', 'a request to another host is blocked', async () => {
    const outcome = await page.evaluate((u) => fetch(u).then(() => 'loaded', () => 'blocked'), BLOCK_CHECK_URL);
    check(outcome === 'blocked', `a request to ${BLOCK_CHECK_URL} was ${outcome}`);
  });

  // 2. Scan: six cards in the agreed order, each one link to a page that exists, with a title, status and picture.
  await step('2-scan', 'six cards in the agreed order, each one link with a title, a status and a picture', async () => {
    const cards = await page.locator('ul.cards > li.card').evaluateAll((els) =>
      els.map((li) => ({
        links: [...li.querySelectorAll('a')].map((a) => a.getAttribute('href')),
        title: li.querySelector('h3')?.textContent.trim() ?? '',
        status: li.querySelector('.chip')?.textContent.trim() ?? '',
        img: !!li.querySelector('img[width][height]'),
      })),
    );
    check(cards.length === order.length, `${cards.length} cards, expected ${order.length}`);
    cards.forEach((c, i) => {
      check(c.links.length === 1, `card ${i + 1} has ${c.links.length} links, expected one`);
      check(c.links[0] === `/projects/${order[i]}/`, `card ${i + 1} links to ${c.links[0]}, expected /projects/${order[i]}/`);
      check(c.title && c.status && c.img, `card ${i + 1} lacks a title, a status or a sized picture`);
    });
    const linked = [...cards.map((c) => c.links[0].split('/')[2])].sort();
    check(JSON.stringify(linked) === JSON.stringify(slugs), `cards lead to ${linked.join(', ')}; project pages are ${slugs.join(', ')}`);
  });
  await step('2-scan', 'picture of the home page', () => shoot('/'));

  // 3 and 4. Try and Understand, for every card: open it from the home page, find the demo before the case
  // study, then reach the case study's "Code and links" from its contents list.
  for (const [i, slug] of order.entries()) {
    const path = `/projects/${slug}/`;
    const project = PROJECTS[i];
    await step('3-try', `${slug}: opens from its card, the demo comes first and nothing plays until asked`, async () => {
      await open('/');
      const card = page.locator('ul.cards > li.card').nth(i);
      const title = (await card.locator('h3').textContent()).trim();
      await card.locator('a').click();
      await page.waitForURL(base + path);
      check((await page.locator('main h1').first().textContent()).trim() === title, `the page's h1 is not the card's title "${title}"`);
      const at = await page.evaluate(() => {
        const demo = document.querySelector('section.demo');
        const cs = document.querySelector('section.case-study');
        return { demo: !!demo, cs: !!cs, before: !!(demo && cs && demo.compareDocumentPosition(cs) & Node.DOCUMENT_POSITION_FOLLOWING) };
      });
      if (demoState(project.demoSpec) === 'placeholder') check(!at.demo && at.cs, 'a project with no demo shows a demo section, or lacks its case study');
      else {
        check(at.demo && at.cs && at.before, 'the demo does not come before the case study');
        check(await page.locator('.demo-block').isVisible(), 'no visible demo block');
      }
      const start = page.locator('.demo-block [data-start]');
      if (await start.count()) check(await start.first().isEnabled(), 'the demo button is disabled');
      const playing = await page.locator('iframe[src], video[src], video[autoplay], audio[autoplay]').count();
      check(playing === 0, `${playing} embed or media element loaded before the visitor asked`);
    });
    await step('4-understand', `picture of ${path}`, () => shoot(path));
    await step('4-understand', `${slug}: six case-study sections in order, and the contents list reaches "Code and links"`, async () => {
      if (here() !== path) await open(path);
      const ids = await page.locator('section.case-study > section[id]').evaluateAll((els) => els.map((e) => e.id));
      if (['london-living', 'the-island'].includes(slug)) {
        check(ids.length === 0, 'an unwritten case study shows section headings');
        check(await page.locator('section.case-study .not-written').count() === 1, 'the "not written yet" line is not shown once');
        return;
      }
      const want = CASE_STUDY_SECTIONS.map((s) => s.id);
      check(JSON.stringify(ids) === JSON.stringify(want), `sections are ${ids.join(', ')}`);
      const toc = page.locator('details.toc');
      if (!(await toc.evaluate((d) => d.open))) await toc.locator('summary').click();
      await toc.locator('a[href="#code-and-links"]').click();
      await page.waitForFunction(() => location.hash === '#code-and-links');
      const top = await page.locator('#code-and-links-h').evaluate((h) => h.getBoundingClientRect().top);
      check(top >= -1 && top < HEIGHTS[width], '"Code and links" is not on screen after following the contents list');
      const code = await page.locator('article.project > header a', { hasText: /^Code$/ }).count();
      if (!project.codeAllowed) check(code === 0, 'a private project shows a code link');
    });
  }

  // 5. Reach out: from a project page's closing block to the contact page in one step, then about, which
  // links back to contact.
  await step('5-reach-out', 'the project page\'s "Get in touch" block opens the contact page', async () => {
    await open(`/projects/${order[0]}/`);
    await page.locator('section.contact-block a[href="/contact/"]').click();
    await page.waitForURL(base + '/contact/');
    const ways = await page.locator('main a[href^="mailto:"], main a[href^="https://"]').count();
    check(ways > 0, 'the contact page offers no email or LinkedIn link');
  });
  await step('5-reach-out', 'picture of the contact page', () => shoot('/contact/'));
  await step('5-reach-out', 'the navigation opens about, which has no photo and links to contact', async () => {
    if (here() !== '/contact/') await open('/contact/');
    await page.locator('nav.site-nav a[href="/about/"]').click();
    await page.waitForURL(base + '/about/');
    check(await page.locator('main a[href="/contact/"]').count() > 0, 'about has no link to /contact/');
    check(await page.locator('main img').count() === 0, 'about shows a picture');
  });
  await step('5-reach-out', 'picture of the about page', () => shoot('/about/'));

  await ctx.close();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().then(
    (ok) => process.exit(ok ? 0 : 1),
    (e) => { console.error(e); process.exit(1); },
  );
}
