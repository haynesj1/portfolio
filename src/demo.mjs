// Demo block logic (specs/information-architecture.md, section 6). Pure, so it can be tested without a browser.
// A project's `demoSpec` in src/data/projects.mjs is null until the owner supplies a demo, or one of:
//   { kind: 'recording', poster?, src, captions?, transcript, description }
//   { kind: 'embed', poster?, url, title, description }
// An embedded page must tell the block it is running: parent.postMessage({ type: 'demo-ready' }, '*') once it has started.
// Without that message within 10 s the block shows the failure message (src/demo-client.mjs).
export const DEMO_KINDS = ['recording', 'embed'];

// Which block to show: 'placeholder' (no usable demo yet), 'recording' or 'embed'.
export function demoState(spec) {
  if (!spec || !DEMO_KINDS.includes(spec.kind)) return 'placeholder';
  if (spec.kind === 'recording' && !spec.src) return 'placeholder';
  if (spec.kind === 'embed') {
    if (spec.url && spec.title && safeEmbedUrl(spec.url)) return 'embed';
    // No usable address yet: fall back to the recording alone (specs/london-living-embed.md, section 6).
    return spec.recording?.src ? 'recording' : 'placeholder';
  }
  return spec.kind;
}

// The label on the button that starts the demo.
export function demoButtonLabel(state, spec) {
  if (state === 'embed' && spec?.buttonLabel) return spec.buttonLabel;
  return state === 'recording' ? 'Play recording' : 'Try it';
}

// Only same-origin paths or https URLs may be embedded.
export function safeEmbedUrl(url) {
  if (typeof url !== 'string') return null;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try { return new URL(url).protocol === 'https:' ? url : null; } catch { return null; }
}

// The recording to show: the spec itself, or the one an embed carries as its fallback. null when there is none.
export function demoRecording(spec) {
  if (!spec) return null;
  const rec = spec.kind === 'recording' ? spec : spec.recording;
  return rec?.src ? rec : null;
}

// The fixed sample buyer profile: the configured address with ?profile=sample, so results show straight away.
export function sampleProfileUrl(url) {
  const safe = safeEmbedUrl(url);
  if (!safe) return null;
  const u = new URL(safe, 'https://placeholder.invalid');
  u.searchParams.set('profile', 'sample');
  return safe.startsWith('/') ? `${u.pathname}${u.search}${u.hash}` : u.href;
}
