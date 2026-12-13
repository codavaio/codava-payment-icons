import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { availableParallelism } from 'node:os';
import sharp from 'sharp';
import { ROOT, RASTER_SIZES, loadIcons, loadTaxonomy, rootVersion } from './lib/icons.mjs';
import { validateIcons } from './lib/validate.mjs';
import { optimizeSvg } from './lib/svg.mjs';
import { writeSiteSeo } from './lib/seo.mjs';

const DIST = join(ROOT, 'dist');
const CORE = join(ROOT, 'packages', 'core');
const LARAVEL_CATALOG = join(ROOT, 'packages', 'laravel', 'resources', 'catalog.json');
const LEGAL_FILES = ['LICENSE', 'TRADEMARKS.md', 'NOTICE'];

const version = rootVersion();
const taxonomy = loadTaxonomy();
const icons = loadIcons();

const errors = await validateIcons(icons, taxonomy);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const write = (path, data) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  return data;
};

rmSync(DIST, { recursive: true, force: true });
const ICONS_OUT = join(DIST, 'icons');

const order = new Map(taxonomy.categories.map((c, i) => [c.id, i]));
const regionOrder = new Map(taxonomy.regions.map((r, i) => [r.id, i]));
icons.sort((a, b) =>
  regionOrder.get(a.meta.region) - regionOrder.get(b.meta.region)
  || order.get(a.meta.category) - order.get(b.meta.category)
  || a.meta.slug.localeCompare(b.meta.slug));

async function processIcon({ dir, rel, files, meta }) {
  const base = join(ICONS_OUT, rel);
  const formats = [];
  const hashes = {};
  let symbol = null;

  if (files.includes('icon.svg')) {
    const svg = optimizeSvg(readFileSync(join(dir, 'icon.svg'), 'utf8'), meta.slug);
    hashes.svg = sha256(write(`${base}.svg`, svg));
    formats.push('svg');
    const inner = svg.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    symbol = `<symbol id="pi-${meta.slug}" viewBox="0 0 512 512">${inner}</symbol>`;
  }

  const png = readFileSync(join(dir, 'icon.png'));
  hashes.png = sha256(write(`${base}.png`, png));
  hashes.webp = sha256(write(`${base}.webp`, await sharp(png).webp({ lossless: true, effort: 4 }).toBuffer()));
  formats.push('webp', 'png');

  await Promise.all(RASTER_SIZES.filter((s) => s !== 512).map(async (size) => {
    const resized = sharp(png).resize(size, size, { kernel: 'lanczos3' });
    write(`${base}-${size}.png`, await resized.clone().png({ compressionLevel: 9, palette: false }).toBuffer());
    write(`${base}-${size}.webp`, await resized.clone().webp({ lossless: true, effort: 4 }).toBuffer());
  }));

  const entry = {
    slug: meta.slug,
    name: meta.name,
    region: meta.region,
    category: meta.category,
    path: rel,
    formats,
    sizes: RASTER_SIZES,
    status: meta.status,
    replaced_by: meta.replaced_by ?? null,
    same_artwork_as: meta.same_artwork_as ?? null,
    aliases: meta.aliases ?? [],
    keywords: { en: meta.keywords?.en ?? [], ar: meta.keywords?.ar ?? [] },
    owner: meta.owner,
    trademark: meta.trademark,
    artwork_license: meta.artwork_license,
    verified_by_owner: meta.verified_by_owner,
    backplate: meta.backplate,
    source: meta.source,
    note: meta.note ?? null,
    added_in: meta.added_in,
    sha256: hashes,
  };
  return { entry, symbol };
}

const results = new Array(icons.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(availableParallelism(), 8) }, async () => {
  while (next < icons.length) {
    const i = next++;
    results[i] = await processIcon(icons[i]);
  }
}));
const catalog = results.map((r) => r.entry);
const symbols = results.map((r) => r.symbol).filter(Boolean);

const fullCatalog = {
  name: 'Codava Payment Icons',
  version,
  license: 'MIT for code, data and Codava artwork; third-party marks belong to their owners (see TRADEMARKS.md)',
  canvas: [512, 512],
  regions: taxonomy.regions,
  categories: taxonomy.categories,
  icons: catalog,
};
const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

write(join(DIST, 'catalog.json'), json(fullCatalog));

const csvCell = (v) => {
  const s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join(' ') : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const csvCols = ['slug', 'name_en', 'name_ar', 'region', 'category', 'status', 'formats', 'owner', 'trademark',
  'artwork_license', 'verified_by_owner', 'source_kind', 'source_page', 'source_resolution', 'checked_on', 'path'];
const csvRows = catalog.map((i) => [i.slug, i.name.en, i.name.ar, i.region, i.category, i.status, i.formats, i.owner,
  i.trademark, i.artwork_license, i.verified_by_owner, i.source.kind, i.source.page, i.source.resolution,
  i.source.checked_on, i.path].map(csvCell).join(','));
write(join(DIST, 'catalog.csv'), `﻿${[csvCols.join(','), ...csvRows].join('\n')}\n`);

write(join(DIST, 'sprite.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols.join('')}</svg>\n`);

const slim = catalog.map((i) => ({
  slug: i.slug, name: i.name, region: i.region, category: i.category, path: i.path, formats: i.formats,
  status: i.status, replaced_by: i.replaced_by, aliases: i.aliases, keywords: i.keywords, trademark: i.trademark,
}));

rmSync(join(CORE, 'icons'), { recursive: true, force: true });
cpSync(ICONS_OUT, join(CORE, 'icons'), { recursive: true });
cpSync(join(DIST, 'catalog.json'), join(CORE, 'catalog.json'));
cpSync(join(DIST, 'sprite.svg'), join(CORE, 'sprite.svg'));
for (const f of LEGAL_FILES) cpSync(join(ROOT, f), join(CORE, f));
for (const pkg of ['vue', 'react']) cpSync(join(ROOT, 'LICENSE'), join(ROOT, 'packages', pkg, 'LICENSE'));
write(join(CORE, 'catalog.js'),
  `export const version = ${JSON.stringify(version)};\nexport const icons = ${JSON.stringify(slim)};\n`);
write(join(CORE, 'names.d.ts'),
  `export type PaymentIconName =\n${catalog.map((i) => `  | '${i.slug}'`).join('\n')}${
    catalog.some((i) => i.aliases.length) ? `\n${catalog.flatMap((i) => i.aliases).map((a) => `  | '${a}'`).join('\n')}` : ''};\n`);

write(LARAVEL_CATALOG, json({ version, icons: slim }));

const SITE = join(DIST, 'site');
cpSync(join(ROOT, 'site'), SITE, { recursive: true });
const assetHash = createHash('sha256')
  .update(['app.js', 'i18n.js', 'styles.css', 'index.html'].map((f) => readFileSync(join(ROOT, 'site', f))).join('\0'))
  .digest('hex').slice(0, 10);
const rewrite = (file, pairs) => {
  let text = readFileSync(join(SITE, file), 'utf8');
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`site/${file}: "${from}" not found`);
    text = text.replaceAll(from, to);
  }
  writeFileSync(join(SITE, file), text);
};
rewrite('index.html', [['href="styles.css"', `href="styles.css?v=${assetHash}"`], ['src="app.js"', `src="app.js?v=${assetHash}"`]]);
rewrite('app.js', [["'./i18n.js'", `'./i18n.js?v=${assetHash}'`]]);
cpSync(ICONS_OUT, join(SITE, 'icons'), { recursive: true });
for (const f of ['catalog.json', 'catalog.csv', 'sprite.svg']) cpSync(join(DIST, f), join(SITE, f));
await writeSiteSeo({ siteDir: SITE, iconsDir: ICONS_OUT, icons: catalog, taxonomy, version });

const zipName = `codava-payment-icons-${version}.zip`;
const RELEASE = join(DIST, 'release');
const STAGE = join(RELEASE, `codava-payment-icons-${version}`);
cpSync(ICONS_OUT, join(STAGE, 'icons'), { recursive: true });
for (const f of ['catalog.json', 'catalog.csv', 'sprite.svg']) cpSync(join(DIST, f), join(STAGE, f));
for (const f of [...LEGAL_FILES, 'README.md', 'README.ar.md', 'CHANGELOG.md']) cpSync(join(ROOT, f), join(STAGE, f));
execFileSync('zip', ['-qrX', join('..', zipName), `codava-payment-icons-${version}`], { cwd: RELEASE });
rmSync(RELEASE, { recursive: true, force: true });

const counts = Object.fromEntries(taxonomy.regions.map((r) => [r.id, catalog.filter((i) => i.region === r.id).length]));
console.log(`Built ${catalog.length} icons (${JSON.stringify(counts)}), ${symbols.length} vectors, v${version}.`);
