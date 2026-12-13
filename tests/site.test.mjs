import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { messages, translate } from '../site/i18n.js';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');

const usedKeys = new Set([
  ...[...html.matchAll(/data-i18n(?:-placeholder|-label)?="([^"]+)"/g)].map((m) => m[1]),
  ...[...app.matchAll(/\bt\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]),
]);

test('every key the site uses is translated in Arabic and English', () => {
  assert.ok(usedKeys.size > 0);
  for (const locale of ['ar', 'en']) {
    const missing = [...usedKeys].filter((key) => !messages[locale][key]);
    assert.deepEqual(missing, [], `missing ${locale} translations`);
  }
});

test('both locales define the same keys', () => {
  assert.deepEqual(Object.keys(messages.ar).sort(), Object.keys(messages.en).sort());
});

test('an unknown key never renders as raw text', () => {
  assert.equal(translate('en', 'noSuchKey'), '');
});
