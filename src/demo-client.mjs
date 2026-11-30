// Client behaviour of the demo block (src/components/Demo.astro). Nothing loads until the visitor presses the start button.
export const EMBED_TIMEOUT_MS = 10000;

export function initDemo(block, timeoutMs = EMBED_TIMEOUT_MS) {
  const start = block.querySelector('[data-start]');
  const poster = block.querySelector('[data-poster]');
  const live = block.querySelector('[data-live]');
  const failed = block.querySelector('[data-failed]');
  const media = block.querySelector('[data-media]');
  const pause = block.querySelector('[data-pause]');
  if (!start || !poster || !live || !media) return;
  const fail = () => { live.hidden = true; if (failed) failed.hidden = false; poster.hidden = false; start.hidden = true; };
  start.addEventListener('click', () => {
    poster.hidden = true;
    live.hidden = false;
    media.addEventListener('error', fail, { once: true });
    media.setAttribute('src', media.dataset.src ?? '');
    if (media.tagName === 'VIDEO') {
      media.addEventListener('error', fail);
      void media.play().catch(() => {});
      if (pause) {
        pause.hidden = false;
        pause.addEventListener('click', () => { if (media.paused) { void media.play().catch(() => {}); } else { media.pause(); } });
        media.addEventListener('pause', () => { pause.textContent = 'Play'; });
        media.addEventListener('play', () => { pause.textContent = 'Pause'; });
      }
      media.focus();
    } else {
      // An iframe gives no error event for a blocked page, so give up if it has not loaded in time.
      const timer = setTimeout(fail, timeoutMs);
      media.addEventListener('load', () => clearTimeout(timer), { once: true });
      media.focus();
    }
  });
}
