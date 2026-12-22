import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  icons, version, DEFAULT_BASE_URL, getIcon, iconPath, iconUrl, iconSources, iconLabel, rasterSizeFor, searchIcons,
} from '../packages/core/index.js';
import { ROOT, rootVersion } from '../scripts/lib/icons.mjs';

test('catalog matches the repository version and withholds unlicensed icons', () => {
  assert.equal(version, rootVersion());
  assert.equal(icons.length, 156);
  assert.equal(getIcon('mada'), undefined);
  assert.equal(getIcon('wasil'), undefined);
});

test('every catalog file is present in the npm package', () => {
  for (const icon of icons) {
    for (const size of [32, 64, 128, 256, 512]) {
      assert.ok(existsSync(join(ROOT, 'packages/core/icons', iconPath(icon.slug, { size }))), `${icon.slug} ${size}`);
    }
    if (icon.formats.includes('svg')) {
      assert.ok(existsSync(join(ROOT, 'packages/core/icons', `${icon.path}.svg`)), icon.slug);
    }
  }
});

test('paths round sizes up and fall back from svg to webp', () => {
  assert.equal(rasterSizeFor(1), 32);
  assert.equal(rasterSizeFor(48), 64);
  assert.equal(rasterSizeFor(9999), 512);
  assert.equal(iconPath('jaib'), 'yemen/wallets/jaib.webp');
  assert.equal(iconPath('jaib', { size: 40, format: 'png' }), 'yemen/wallets/jaib-64.png');
  assert.equal(iconPath('jaib', { format: 'svg' }), 'yemen/wallets/jaib.webp');
  assert.equal(iconPath('visa', { format: 'svg' }), 'international/brands/visa.svg');
  assert.throws(() => iconPath('jaib', { format: 'gif' }), /Unsupported format/);
  assert.throws(() => iconPath('nope'), /Unknown payment icon/);
});

test('urls use the CDN by default and accept a base url', () => {
  assert.equal(DEFAULT_BASE_URL, 'https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons');
  assert.equal(iconUrl('jaib', { size: 64 }), `${DEFAULT_BASE_URL}/yemen/wallets/jaib-64.webp`);
  assert.equal(iconUrl('jaib', { baseUrl: '/assets/pi/' }), '/assets/pi/yemen/wallets/jaib.webp');
});

test('sources provide a 2x candidate for rasters only', () => {
  const raster = iconSources('jaib', { size: 48, baseUrl: '' });
  assert.deepEqual(raster, { src: '/yemen/wallets/jaib-64.webp', srcset: '/yemen/wallets/jaib-64.webp 1x, /yemen/wallets/jaib-128.webp 2x' });
  assert.equal(iconSources('visa', { format: 'svg', baseUrl: '' }).srcset, '');
  assert.equal(iconSources('jaib', { size: 512, baseUrl: '' }).srcset, '');
});

test('labels and search work in Arabic and English', () => {
  assert.equal(iconLabel('jaib', 'ar'), 'جيب');
  assert.equal(iconLabel('jaib', 'en-US'), 'Jaib');
  assert.ok(searchIcons('كريمي').some((i) => i.slug === 'kuraimi-jawal'));
  assert.ok(searchIcons('KURAIMI').some((i) => i.slug === 'kuraimi-jawal'));
  assert.ok(searchIcons('visa').every((i) => i.region === 'international'));
  assert.ok(searchIcons('', { region: 'generic' }).every((i) => i.region === 'generic'));
  assert.ok(searchIcons('', { includeLegacy: false }).every((i) => i.status === 'active'));
});
