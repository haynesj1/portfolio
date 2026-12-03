(function () {
  var KEY = 'motion';
  var root = document.documentElement;
  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'off' || v === 'on' ? v : null; } catch (e) { return null; }
  }
  function device() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on'; } catch (e) { return 'on'; }
  }
  function sync() {
    var b = document.querySelector('[data-motion-toggle]');
    if (b) b.setAttribute('aria-pressed', root.getAttribute('data-motion') === 'off' ? 'true' : 'false');
  }
  function apply(state) {
    if (state === 'off') root.setAttribute('data-motion', 'off'); else root.removeAttribute('data-motion');
    sync();
  }
  apply(stored() || device());
  document.addEventListener('DOMContentLoaded', sync);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest('[data-motion-toggle]')) return;
    var next = root.getAttribute('data-motion') === 'off' ? 'on' : 'off';
    try { localStorage.setItem(KEY, next); } catch (err) { /* storage unavailable: the choice lasts for this page only */ }
    apply(next);
  });
  try {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function () {
      if (!stored()) apply(device());
    });
  } catch (e) { /* older browsers */ }
})();
