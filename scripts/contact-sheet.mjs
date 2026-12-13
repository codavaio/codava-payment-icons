// Usage: node scripts/contact-sheet.mjs [slug...]
// Without slugs, renders icons whose folders changed against $BASE_REF (default origin/main),
// or every icon when git has no such ref.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT, loadIcons } from './lib/icons.mjs';

const all = loadIcons();

function changedSlugs() {
  const base = process.env.BASE_REF ?? 'origin/main';
  try {
    const out = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`, '--', 'icons'], { cwd: ROOT, encoding: 'utf8' });
    return [...new Set(out.split('\n').filter(Boolean).map((p) => p.split('/')[3]))];
  } catch {
    return all.map((i) => i.meta.slug);
  }
}

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : changedSlugs();
const icons = all.filter((i) => slugs.includes(i.meta.slug));
if (!icons.length) {
  console.log('No changed icons.');
  process.exit(0);
}

const CELL_W = 300;
const CELL_H = 190;
const COLS = Math.min(4, icons.length);
const rows = Math.ceil(icons.length / COLS);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const layers = [];
for (const [n, { dir, meta }] of icons.entries()) {
  const left = (n % COLS) * CELL_W;
  const top = Math.floor(n / COLS) * CELL_H;
  const icon = await sharp(join(dir, 'icon.png')).resize(128, 128).toBuffer();
  const darkTile = await sharp({ create: { width: 136, height: 136, channels: 4, background: '#101b30' } })
    .composite([{ input: icon, left: 4, top: 4 }]).png().toBuffer();
  layers.push({ input: icon, left: left + 12, top: top + 8 });
  layers.push({ input: darkTile, left: left + 152, top: top + 4 });
  const label = `<svg width="${CELL_W}" height="44" xmlns="http://www.w3.org/2000/svg">
    <text x="12" y="16" font-family="sans-serif" font-size="13" fill="#061229">${esc(meta.slug)}</text>
    <text x="12" y="36" font-family="sans-serif" font-size="13" fill="#56647e">${esc(meta.name.en)} · ${esc(meta.name.ar)}</text></svg>`;
  layers.push({ input: Buffer.from(label), left, top: top + 144 });
}

mkdirSync(join(ROOT, 'dist'), { recursive: true });
const out = join(ROOT, 'dist', 'contact-sheet.png');
await sharp({ create: { width: COLS * CELL_W, height: rows * CELL_H, channels: 4, background: '#ffffff' } })
  .composite(layers).png().toFile(out);
console.log(`Contact sheet with ${icons.length} icon(s): ${out}`);
