// The one list of projects: it fixes their order, their routes, the kind of demo each page
// will carry and whether a code link is allowed (specs/information-architecture.md, sections 2 and 4).
// `codeUrl` stays null until the owner supplies a public link; a private project never has one.
// `demoSpec` is null until a real demo exists (see src/demo.mjs for its shape).
// Wording is deliberately absent: each page shows placeholder text until the owner supplies it.
export const PROJECTS = [
  { slug: 'london-living', title: 'London Living', demo: 'live embed', codeAllowed: true, codeUrl: null, demoSpec: null },
  { slug: 'the-island', title: 'The Island', demo: 'recording and audio excerpt', codeAllowed: true, codeUrl: null, demoSpec: null },
  { slug: 'goals-assistant', title: 'Goals Assistant', demo: 'recording', codeAllowed: false, codeUrl: null, demoSpec: null },
  { slug: 'kindle-daily', title: 'Kindle Daily', demo: 'recording', codeAllowed: true, codeUrl: null, demoSpec: null },
  { slug: 'clear80', title: 'Clear80', demo: 'recording', codeAllowed: false, codeUrl: null, demoSpec: null },
  { slug: 'development-system', title: 'Development system', demo: 'recording', codeAllowed: true, codeUrl: null, demoSpec: null },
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
