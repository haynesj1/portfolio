// Smoke check: run after `npm run build`. Verifies expected routes were generated.
import { readFileSync, existsSync } from 'node:fs';
import { brokenLinks, frameLinks } from './links.mjs';
import { PROJECTS } from '../src/data/projects.mjs';
import { demoState } from '../src/demo.mjs';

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
  // Only finished things are shown: the word "Placeholder" is left to the home and about pages, which wait for the owner's words.
  if (!['dist/index.html', 'dist/about/index.html'].includes(file) && /placeholder/i.test(html)) {
    console.error(`${file}: shows the word "placeholder"`); failed = true; continue;
  }
  if (file.includes('/projects/') || file.includes('example-project')) {
    const ids = ['what-it-is', 'what-was-hard', 'decisions', 'how-i-know', 'what-went-wrong', 'code-and-links'];
    const slug = file.split('/')[2];
    const written = file.includes('example-project') || ['development-system', 'goals-assistant', 'kindle-daily', 'clear80'].includes(slug);
    const sectionIds = [...html.matchAll(/<section id="([a-z-]+)"/g)].map((m) => m[1]);
    const project = PROJECTS.find((p) => p.slug === slug);
    const wantDemo = file.includes('example-project') || demoState(project?.demoSpec) !== 'placeholder';
    const problems = [];
    if (written) {
      const at = ids.map((id) => html.indexOf(`id="${id}"`));
      if (JSON.stringify(sectionIds) !== JSON.stringify(ids)) problems.push(`sections are ${sectionIds.join(', ') || 'none'}`);
      if (!html.includes('class="toc"')) problems.push('no contents list');
      ids.forEach((id, k) => {
        const end = k + 1 < ids.length ? html.indexOf(`id="${ids[k + 1]}"`) : html.indexOf('class="next-project"');
        if (!file.includes('example-project') && at[k] >= 0 && end - at[k] < 150) problems.push(`${id} is empty`);
      });
      if (html.includes('not written yet')) problems.push('a written case study says it is not written');
    } else {
      if (sectionIds.length || html.includes('class="toc"')) problems.push('an unwritten case study shows section headings or a contents list');
      if ((html.match(/The case study for this project is not written yet\./g) || []).length !== 1) problems.push('the "not written yet" line is not shown exactly once');
    }
    if (html.includes('class="demo"') !== wantDemo) problems.push(wantDemo ? 'its demo is missing' : 'it shows a demo section with no demo');
    if (!html.includes('next-project')) problems.push('no next link');
    if (problems.length) { console.error(`${file}: ${problems.join('; ')}`); failed = true; continue; }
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
