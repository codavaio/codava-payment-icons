// Usage: node scripts/purge-cdn.mjs [slug ...]
// Refreshes jsDelivr's cached @{major} files after a release is approved on npm.
// With slugs, every format and size of those icons is purged; without, only the catalog files.
import { RASTER_SIZES, loadIcons, rootVersion } from './lib/icons.mjs';

const major = rootVersion().split('.')[0];
const base = `/npm/@codavaio/codava-payment-icons@${major}`;
const slugs = process.argv.slice(2);
const icons = loadIcons();

const paths = ['catalog.json', 'catalog.csv', 'sprite.svg', 'index.js', 'package.json'].map((f) => `${base}/${f}`);
for (const slug of slugs) {
  const icon = icons.find((i) => i.meta.slug === slug);
  if (!icon) {
    console.error(`Unknown slug "${slug}".`);
    process.exit(1);
  }
  const file = `${base}/icons/${icon.rel.replace(/\/[^/]+$/, '')}/${slug}`;
  for (const ext of ['webp', 'png']) {
    for (const size of RASTER_SIZES) paths.push(size === 512 ? `${file}.${ext}` : `${file}-${size}.${ext}`);
  }
  paths.push(`${file}.svg`);
}

for (let i = 0; i < paths.length; i += 50) {
  const res = await fetch('https://purge.jsdelivr.net/', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: paths.slice(i, i + 50) }),
  });
  if (!res.ok) {
    console.error(`jsDelivr purge failed: HTTP ${res.status} ${await res.text()}`);
    process.exit(1);
  }
}
console.log(`Purged ${paths.length} jsDelivr paths.`);
