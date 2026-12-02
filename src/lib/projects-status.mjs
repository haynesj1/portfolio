// The project list with live status merged in, fetched once per build.
import { PROJECTS } from '../data/projects.mjs';
import { loadStatus, applyStatus } from './status.mjs';

let cached;
export function getProjects() {
  cached ??= loadStatus({ ids: PROJECTS.map((p) => p.slug) }).then(({ byId, warning }) => {
    if (warning) console.warn(`[status] ${warning}; showing the fixed status from src/data/projects.mjs`);
    return applyStatus(PROJECTS, byId);
  });
  return cached;
}
export async function getProject(slug) {
  return (await getProjects()).find((p) => p.slug === slug);
}
