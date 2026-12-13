// Client behaviour of the demo block (src/components/Demo.astro). Nothing loads until the visitor presses the start button.
export const EMBED_TIMEOUT_MS = 10000;
export const READY_MESSAGE = 'demo-ready';

export function initDemo(block, timeoutMs = EMBED_TIMEOUT_MS) {
  const start = block.querySelector('[data-start]');
  const poster = block.querySelector('[data-poster]');
  const live = block.querySelector('[data-live]');
  const failed = block.querySelector('[data-failed]');
  const media = block.querySelector('[data-media]');
  const loading = block.querySelector('[data-loading]');
  const recPlay = block.querySelector('[data-recording-play]');
  const recVideo = block.querySelector('[data-recording]');
  const pause = block.querySelector('[data-pause]');
  if (!start || !poster || !live || !media) return;
  // On failure the frame is replaced at the same size by the failure state (for an embed: the recording poster, a sentence and the full-screen link).
  const fail = () => {
    live.hidden = true;
    if (loading) loading.hidden = true;
    if (failed) failed.hidden = false;
    poster.hidden = media.tagName === 'IFRAME' && !!failed;
    start.hidden = true;
  };
  if (recPlay && recVideo) {
    recPlay.addEventListener('click', () => {
      recPlay.hidden = true;
      recVideo.hidden = false;
      recVideo.setAttribute('src', recVideo.dataset.src ?? '');
      void recVideo.play().catch(() => {});
      recVideo.focus();
    });
  }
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
      // An iframe gives no error event, and its load event fires for an error page too, so neither proves the demo works.
      // The embedded page confirms it is running with postMessage({ type: 'demo-ready' }); without that in time, show the failure state.
      const expected = new URL(media.dataset.src ?? '', location.href).origin;
      const ready = (event) => {
        if (event.source !== media.contentWindow || event.origin !== expected || event.data?.type !== READY_MESSAGE) return;
        clearTimeout(timer);
        if (loading) loading.hidden = true;
        window.removeEventListener('message', ready);
      };
      const timer = setTimeout(() => { window.removeEventListener('message', ready); fail(); }, timeoutMs);
      window.addEventListener('message', ready);
      media.focus();
    }
  });
}
