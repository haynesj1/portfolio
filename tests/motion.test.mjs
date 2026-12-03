import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../src/motion-script.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

function run({ reduced = false, store = {}, storageBroken = false } = {}) {
  const attrs = {};
  const listeners = {};
  const button = { pressed: 'false', setAttribute(k, v) { if (k === 'aria-pressed') this.pressed = v; } };
  const win = {
    matchMedia: () => ({ matches: reduced, addEventListener() {} }),
    localStorage: storageBroken ? { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } }
      : { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  };
  const doc = {
    documentElement: { setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; }, getAttribute: (k) => attrs[k] ?? null },
    querySelector: () => button,
    addEventListener: (t, f) => { listeners[t] = f; },
  };
  vm.runInNewContext(script, { window: win, document: doc, localStorage: win.localStorage });
  const click = () => listeners.click({ target: { closest: () => button } });
  return { attrs, button, click, store };
}

test('follows the device setting before any choice', () => {
  assert.equal(run({ reduced: true }).attrs['data-motion'], 'off');
  assert.equal(run({ reduced: false }).attrs['data-motion'], undefined);
});
test('a stored choice beats the device setting', () => {
  assert.equal(run({ reduced: true, store: { motion: 'on' } }).attrs['data-motion'], undefined);
  assert.equal(run({ reduced: false, store: { motion: 'off' } }).attrs['data-motion'], 'off');
});
test('the toggle flips the marker, aria-pressed and the stored choice', () => {
  const r = run();
  r.click();
  assert.equal(r.attrs['data-motion'], 'off');
  assert.equal(r.button.pressed, 'true');
  assert.equal(r.store.motion, 'off');
  r.click();
  assert.equal(r.attrs['data-motion'], undefined);
  assert.equal(r.button.pressed, 'false');
});
test('works when storage is unavailable', () => {
  const r = run({ storageBroken: true });
  r.click();
  assert.equal(r.attrs['data-motion'], 'off');
});
test('the base design has no animation or transition, and motion-off disables any that appear', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.includes("data-motion='off'"));
  const offenders = rules.filter((l) => /\b(animation|transition|@keyframes)\b/.test(l));
  assert.deepEqual(offenders, []);
  assert.match(css, /html\[data-motion='off'\][^{]*\{[^}]*animation: none !important[^}]*transition: none !important/);
});
