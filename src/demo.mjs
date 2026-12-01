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
  if (spec.kind === 'embed' && !(spec.url && spec.title)) return 'placeholder';
  return spec.kind;
}

// The label on the button that starts the demo.
export function demoButtonLabel(state) {
  return state === 'recording' ? 'Play recording' : 'Try it';
}

// Only same-origin paths or https URLs may be embedded.
export function safeEmbedUrl(url) {
  if (typeof url !== 'string') return null;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try { return new URL(url).protocol === 'https:' ? url : null; } catch { return null; }
}
