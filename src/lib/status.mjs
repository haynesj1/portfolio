// Build-time project status (specs/build-time-status.md).
// The file is read over plain HTTPS with no token. Only `id`, `percent` and `updated` ever leave
// this module; any other field is dropped. Any problem falls back to the fixed status in the data file.
import { formatDate } from '../data/projects.mjs';

export const STATUS_URL = 'https://raw.githubusercontent.com/haynesj1/portfolio/status/project-status.json';
export const STALE_DAYS = 14;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
// Rejects impossible calendar dates such as 2026-11-31 (Date.parse would roll them over).
const isDate = (s) => {
  if (typeof s !== 'string' || !ISO.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
};
const days = (iso) => Date.parse(`${iso}T00:00:00Z`) / 86400000;

// Checks parsed JSON against the spec's shape. Returns { ok: true, byId } or { ok: false, reason }.
// `byId` holds only { percent?, updated } per known project id.
export function validateStatus(data, ids, today) {
  if (!data || typeof data !== 'object' || data.version !== 1 || !isDate(data.generated) || !Array.isArray(data.projects)) {
    return { ok: false, reason: 'wrong shape' };
  }
  if (days(today) - days(data.generated) > STALE_DAYS) return { ok: false, reason: `stale (generated ${data.generated})` };
  const byId = new Map();
  for (const entry of data.projects) {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string') return { ok: false, reason: 'wrong shape' };
    if (!ids.includes(entry.id)) continue; // not one of the six projects: ignored, never shown
    const { percent, updated } = entry;
    if (!isDate(updated)) return { ok: false, reason: 'wrong shape' };
    if (percent !== undefined && !(Number.isInteger(percent) && percent >= 0 && percent <= 100)) return { ok: false, reason: 'wrong shape' };
    byId.set(entry.id, percent === undefined ? { updated } : { percent, updated });
  }
  return { ok: true, byId };
}

// Fetches and validates the file. Never throws: returns { byId, warning } where byId is empty on any problem.
export async function loadStatus({ ids, fetchImpl = fetch, now = new Date(), url = STATUS_URL }) {
  const today = now.toISOString().slice(0, 10);
  let data;
  try {
    const res = await fetchImpl(url);
    if (!res.ok) return { byId: new Map(), warning: `status file missing (HTTP ${res.status})` };
    data = await res.json();
  } catch (err) {
    return { byId: new Map(), warning: `status file unreadable (${err?.message ?? err})` };
  }
  const result = validateStatus(data, ids, today);
  if (!result.ok) return { byId: new Map(), warning: `status file not used: ${result.reason}` };
  return { byId: result.byId, warning: null };
}

// Merges live status into the project list. Each project gets `percent` (or null) and `updated`;
// `live` says whether they came from the file.
export function applyStatus(projects, byId) {
  return projects.map((p) => {
    const live = byId.get(p.slug);
    return live
      ? { ...p, updated: live.updated, percent: live.percent ?? null, live: true }
      : { ...p, percent: null, live: false };
  });
}

// "72% of its 2026 scope · updated 26 November" (date only when there is no percentage).
export function statusLine(project) {
  const [y, m, d] = project.updated.split('-');
  const date = formatDate(`${y}-${m}-${d}`).replace(/ \d{4}$/, '');
  const updated = `updated ${date}`;
  return project.live && project.percent != null ? `${project.percent}% of its 2026 scope · ${updated}` : updated;
}
