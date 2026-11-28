import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactLinks, contact } from '../src/data/site.mjs';

test('no contact values are committed by default', () => {
  assert.deepEqual(contact, { linkedin: '', email: '' });
  assert.deepEqual(contactLinks(), []);
});
test('email and LinkedIn are listed only when set', () => {
  assert.deepEqual(contactLinks({ email: 'a@b.test', linkedin: '' }).map((l) => l.href), ['mailto:a@b.test']);
  assert.deepEqual(contactLinks({ email: '', linkedin: 'https://l.test/x' }).map((l) => l.label), ['LinkedIn']);
  assert.equal(contactLinks({ email: 'a@b.test', linkedin: 'https://l.test/x' }).length, 2);
});
