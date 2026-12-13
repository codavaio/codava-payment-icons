import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { loadIcons } from '../scripts/lib/icons.mjs';
import { optimizeSvg } from '../scripts/lib/svg.mjs';

const render = (svg) => sharp(Buffer.from(svg)).resize(128, 128).ensureAlpha().raw().toBuffer();

test('SVG optimisation does not visibly change any icon', async () => {
  for (const { dir, files, meta } of loadIcons().filter((i) => i.files.includes('icon.svg'))) {
    const original = readFileSync(join(dir, 'icon.svg'), 'utf8');
    const [a, b] = await Promise.all([render(original), render(optimizeSvg(original, meta.slug))]);
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]);
    assert.ok(diff / a.length < 1, `${meta.slug} differs by ${(diff / a.length).toFixed(2)} per channel`);
    assert.ok(files.includes('icon.png'));
  }
});
