// Smoke check: run after `npm run build`. Verifies expected routes were generated.
import { readFileSync, existsSync } from 'node:fs';
import { brokenLinks, frameLinks } from './links.mjs';

const checks = [
  ['dist/index.html', 'Portfolio'],
  ['dist/example-project/index.html', 'synthetic fixture'],
  ['dist/about/index.html', '<h1>About</h1>'],
  ['dist/contact/index.html', '<h1>Contact</h1>'],
  ...['london-living', 'the-island', 'goals-assistant', 'kindle-daily', 'clear80', 'development-system']
    .map((s) => [`dist/projects/${s}/index.html`, 'In build']),
];
let failed = false;
for (const [file, text] of checks) {
  if (!existsSync(file)) { console.error(`MISSING ${file}`); failed = true; continue; }
  const html = readFileSync(file, 'utf8');
  if (!html.includes(text)) { console.error(`${file} lacks "${text}"`); failed = true; continue; }
  if (file.includes('example-project') && !/<h1[^>]*>Example project<\/h1>/.test(html)) {
    console.error(`${file}: MDX heading not rendered`); failed = true; continue;
  }
  if (file.includes('/projects/') || file.includes('example-project')) {
    const sections = ['what-it-is', 'what-was-hard', 'decisions', 'how-i-know', 'what-went-wrong', 'code-and-links'];
    const at = sections.map((id) => html.indexOf(`id="${id}"`));
    if (at.some((i) => i < 0) || at.some((i, k) => k && i < at[k - 1]) || !html.includes('class="toc"') || !html.includes('next-project')) {
      console.error(`${file}: case study sections, contents list or next link missing or out of order`); failed = true; continue;
    }
  }
  if (file.includes('/projects/') || file.includes('example-project')) {
    // Section-slot rendering: supplied MDX sections replace the placeholder; sections without content keep it.
    const ids = ['what-it-is', 'what-was-hard', 'decisions', 'how-i-know', 'what-went-wrong', 'code-and-links'];
    const supplied = ['development-system', 'goals-assistant', 'kindle-daily', 'clear80'].some((s) => file.includes(s)) ? ids : [];
    const bad = ids.filter((id, k) => {
      const start = html.indexOf(`id="${id}"`);
      const end = k + 1 < ids.length ? html.indexOf(`id="${ids[k + 1]}"`) : html.indexOf('class="facts"');
      const body = html.slice(start, end);
      const hasPlaceholder = body.includes('class="placeholder"');
      return supplied.includes(id) ? hasPlaceholder || body.length < 150 : !hasPlaceholder;
    });
    if (bad.length) { console.error(`${file}: section content or placeholder wrong for ${bad.join(', ')}`); failed = true; continue; }
  }
  if (file === 'dist/index.html') {
    const slugs = ['london-living', 'the-island', 'goals-assistant', 'kindle-daily', 'clear80', 'development-system'];
    const from = html.indexOf('class="intro"');
    const at = slugs.map((s) => html.indexOf(`href="/projects/${s}/"`, from));
    const cards = (html.match(/<li class="card[ "]/g) || []).length;
    const intro = html.indexOf('class="intro"'), how = html.lastIndexOf('href="/projects/development-system/"'), contact = html.indexOf('class="contact-block"');
    if (cards !== 6 || at.some((i) => i < 0) || at.some((i, k) => k && i < at[k - 1]) || !(intro < at[0] && at[5] < how && how < contact) || /<img[^>]*>/.test(html) === false || !/<img[^>]*loading="lazy"[^>]*width="\d+"[^>]*height="\d+"|<img[^>]*width="\d+"[^>]*height="\d+"[^>]*loading="lazy"/.test(html)) {
      console.error(`${file}: landing needs intro, six cards in order, how-I-work line, contact block, lazy sized images`); failed = true; continue;
    }
  }
  const broken = brokenLinks(html);
  if (broken.length) { console.error(`${file}: navigation or footer links with no built page: ${broken.join(', ')}`); failed = true; continue; }
  if (!frameLinks(html).includes('/contact/')) {
    console.error(`${file}: no link to /contact/ in the navigation or footer`); failed = true; continue;
  }
  if (!/<footer\b[\s\S]*?href="\/contact\/"[\s\S]*?<\/footer>/.test(html)) {
    console.error(`${file}: footer does not link to /contact/`); failed = true; continue;
  }
  console.log(`ok ${file}`);
}
process.exit(failed ? 1 : 0);
