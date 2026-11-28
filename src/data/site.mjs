// Values the owner sets. Empty by default: nothing personal is committed by the build.
// linkedin: full profile address, e.g. 'https://www.linkedin.com/in/...'
// email: address for the mailto link; set once the portfolio's own domain exists.
export const contact = {
  linkedin: '',
  email: '',
};

// Contact links to show, in order. An empty value is left out.
export function contactLinks(c = contact) {
  const links = [];
  if (c.email) links.push({ label: 'Email', href: `mailto:${c.email}`, text: c.email });
  if (c.linkedin) links.push({ label: 'LinkedIn', href: c.linkedin, text: 'LinkedIn profile' });
  return links;
}
