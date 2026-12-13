import { icons, version } from './catalog.js';

export { icons, version };

export const RASTER_SIZES = [32, 64, 128, 256, 512];
export const DEFAULT_BASE_URL = `https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@${version.split('.')[0]}/icons`;

const bySlug = new Map();
for (const icon of icons) {
  bySlug.set(icon.slug, icon);
  for (const alias of icon.aliases) bySlug.set(alias, icon);
}

export function getIcon(name) {
  return bySlug.get(name);
}

function requireIcon(name) {
  const icon = getIcon(name);
  if (!icon) throw new Error(`Unknown payment icon "${name}"`);
  return icon;
}

export function rasterSizeFor(size) {
  return RASTER_SIZES.find((s) => s >= size) ?? 512;
}

export function iconPath(name, { format = 'webp', size = 512 } = {}) {
  const icon = requireIcon(name);
  if (format === 'svg') {
    if (icon.formats.includes('svg')) return `${icon.path}.svg`;
    format = 'webp';
  }
  if (format !== 'webp' && format !== 'png') throw new Error(`Unsupported format "${format}"`);
  const px = rasterSizeFor(size);
  return px === 512 ? `${icon.path}.${format}` : `${icon.path}-${px}.${format}`;
}

export function iconUrl(name, { baseUrl = DEFAULT_BASE_URL, ...options } = {}) {
  return `${baseUrl.replace(/\/+$/, '')}/${iconPath(name, options)}`;
}

/** Returns {src, srcset} sized for 1x and 2x screens; srcset is empty for SVG. */
export function iconSources(name, { size = 48, format = 'webp', baseUrl = DEFAULT_BASE_URL } = {}) {
  const src = iconUrl(name, { size, format, baseUrl });
  if (src.endsWith('.svg')) return { src, srcset: '' };
  const x2 = iconUrl(name, { size: size * 2, format, baseUrl });
  return { src, srcset: x2 === src ? '' : `${src} 1x, ${x2} 2x` };
}

export function iconLabel(nameOrIcon, locale = 'en') {
  const icon = typeof nameOrIcon === 'string' ? requireIcon(nameOrIcon) : nameOrIcon;
  return locale.startsWith('ar') ? icon.name.ar : icon.name.en;
}

const normalize = (s) =>
  s.toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\s_-]+/g, ' ')
    .trim();

export function searchIcons(query = '', { region, category, includeLegacy = true } = {}) {
  const q = normalize(query);
  return icons.filter((icon) => {
    if (region && icon.region !== region) return false;
    if (category && icon.category !== category) return false;
    if (!includeLegacy && icon.status === 'legacy') return false;
    if (!q) return true;
    const haystack = normalize([
      icon.slug, icon.name.en, icon.name.ar, ...icon.aliases, ...icon.keywords.en, ...icon.keywords.ar,
    ].join(' '));
    return q.split(' ').every((term) => haystack.includes(term));
  });
}
