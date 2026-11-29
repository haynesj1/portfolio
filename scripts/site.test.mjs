import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactLinks, contact } from '../src/data/site.mjs';

test('the contact page links to LinkedIn and, until the domain exists, to nothing else', () => {
  assert.match(contact.linkedin, /^https:\/\/www\.linkedin\.com\/in\/[^/]+\/$/);
  assert.equal(contact.email, '');
  assert.deepEqual(contactLinks().map((l) => l.label), ['LinkedIn']);
});
test('email and LinkedIn are listed only when set', () => {
  assert.deepEqual(contactLinks({ email: 'a@b.test', linkedin: '' }).map((l) => l.href), ['mailto:a@b.test']);
  assert.deepEqual(contactLinks({ email: '', linkedin: 'https://l.test/x' }).map((l) => l.label), ['LinkedIn']);
  assert.equal(contactLinks({ email: 'a@b.test', linkedin: 'https://l.test/x' }).length, 2);
});
