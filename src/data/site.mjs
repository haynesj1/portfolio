// Values the owner sets. Nothing goes here unless the owner gave it.
// linkedin: full profile address. Given by the owner on 29 Nov 2026 (vision, decision 3).
// email: address for the mailto link; set once the portfolio's own domain exists.
export const contact = {
  linkedin: 'https://www.linkedin.com/in/jordan--haynes/',
  email: '',
};

// Contact links to show, in order. An empty value is left out.
export function contactLinks(c = contact) {
  const links = [];
  if (c.email) links.push({ label: 'Email', href: `mailto:${c.email}`, text: c.email });
  if (c.linkedin) links.push({ label: 'LinkedIn', href: c.linkedin, text: 'LinkedIn profile' });
  return links;
}
