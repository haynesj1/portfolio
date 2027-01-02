import { LONDON_LIVING_URL, LONDON_LIVING_RECORDING } from './london-living.mjs';

// The one list of projects: it fixes their order, their routes, the kind of demo each page
// will carry and whether a code link is allowed (specs/information-architecture.md, sections 2 and 4).
// `codeUrl` stays null until the owner supplies a public link; a private project never has one.
// `demoSpec` is null until a real demo exists (see src/demo.mjs for its shape).
// `status` and `updated` are fixed placeholders until the build-time status issue replaces them.
// `stack` and `dates` are optional strings the owner supplies per project; while absent, the page leaves that fact out.
// Wording is deliberately absent: a page shows only what exists: no demo, promise, case-study section or fact appears until it is supplied.
export const PROJECTS = [
  { slug: 'london-living', status: 'In build', updated: '2026-11-27', title: 'London Living', demo: 'live embed', codeAllowed: true, codeUrl: null, demoSpec: { kind: 'embed', url: LONDON_LIVING_URL, title: 'London Living, live demo on a sample buyer profile', description: 'London Living, shown on a sample buyer profile.', buttonLabel: 'Start the demo', recording: LONDON_LIVING_RECORDING } },
  { slug: 'the-island', status: 'In build', updated: '2026-11-27', title: 'The Island', demo: 'recording and audio excerpt', codeAllowed: true, codeUrl: null, demoSpec: null },
  { slug: 'goals-assistant', status: 'In build', updated: '2026-11-27', title: 'Goals Assistant', demo: 'recording', codeAllowed: false, codeUrl: null, demoSpec: null },
  { slug: 'kindle-daily', status: 'In build', updated: '2026-11-27', title: 'Kindle Daily', demo: 'recording', codeAllowed: true, codeUrl: null, demoSpec: null },
  { slug: 'clear80', status: 'In build', updated: '2026-11-27', title: 'Clear80', demo: 'recording', codeAllowed: false, codeUrl: null, demoSpec: null },
  { slug: 'development-system', status: 'In build', updated: '2026-11-27', title: 'Development system', demo: 'recording', codeAllowed: true, codeUrl: null, demoSpec: null },
];

// The six sections of a case study, in the spec's fixed order (section 7).
export const CASE_STUDY_SECTIONS = [
  { id: 'what-it-is', title: "What it is and who it's for" },
  { id: 'what-was-hard', title: 'What was hard' },
  { id: 'decisions', title: 'What I decided and why' },
  { id: 'how-i-know', title: 'How I know it works' },
  { id: 'what-went-wrong', title: 'What went wrong or is still missing' },
  { id: 'code-and-links', title: 'Code and links' },
];

export function projectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug);
}

// The project after this one, wrapping from the last back to the first.
export function nextProject(slug) {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}

// The link shown for code: only when the project allows one and the data gives one.
export function codeLink(project) {
  return project.codeAllowed && project.codeUrl ? project.codeUrl : null;
}

// "27 November 2026" from an ISO date, with no time-zone surprises.
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

// The two Facts-strip values for a page: the project's own text when supplied, otherwise nothing: `supplied` is false and the page leaves the fact out (a synthetic page gets fixture text).
export function factsFor(project, synthetic = false) {
  const one = (value) => {
    const text = typeof value === 'string' ? value.trim() : '';
    return text
      ? { text, supplied: true }
      : { text: synthetic ? 'Synthetic fixture text.' : '', supplied: false };
  };
  return { stack: one(project.stack), dates: one(project.dates) };
}
