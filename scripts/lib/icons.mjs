import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const ICONS_DIR = join(ROOT, 'icons');
export const CANVAS = 512;
export const RASTER_SIZES = [32, 64, 128, 256, 512];
export const ALLOWED_FILES = new Set(['meta.json', 'icon.png', 'icon.svg']);
export const MAX_PNG_BYTES = 512 * 1024;
export const MAX_SVG_BYTES = 128 * 1024;

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function loadTaxonomy() {
  return readJson(join(ROOT, 'data', 'taxonomy.json'));
}

export function rootVersion() {
  return readJson(join(ROOT, 'package.json')).version;
}

/**
 * @returns {Array<{dir: string, rel: string, files: string[], meta: object}>}
 */
export function loadIcons(iconsDir = ICONS_DIR) {
  const out = [];
  const walk = (dir) => {
    const entries = readdirSync(dir).sort();
    if (entries.includes('meta.json')) {
      out.push({
        dir,
        rel: relative(iconsDir, dir).split(sep).join('/'),
        files: entries,
        meta: readJson(join(dir, 'meta.json')),
      });
      return;
    }
    for (const name of entries) {
      const child = join(dir, name);
      if (statSync(child).isDirectory()) walk(child);
    }
  };
  if (existsSync(iconsDir)) walk(iconsDir);
  return out;
}

const UNSAFE_SVG_PATTERNS = [
  [/<script\b/i, 'contains <script>'],
  [/<foreignObject\b/i, 'contains <foreignObject>'],
  [/<!DOCTYPE|<!ENTITY/i, 'contains a DOCTYPE or ENTITY declaration'],
  [/<image\b/i, 'embeds a raster <image>; ship it as icon.png instead'],
  [/\son[a-z]+\s*=/i, 'contains an inline event handler'],
  [/(?:xlink:)?href\s*=\s*["']\s*(?!#)/i, 'references an external resource'],
  [/url\(\s*["']?\s*(?!#)/i, 'uses a non-local url()'],
  [/javascript:/i, 'contains a javascript: URL'],
  [/@import/i, 'contains a CSS @import'],
];

export function svgProblems(svg) {
  const problems = UNSAFE_SVG_PATTERNS.filter(([re]) => re.test(svg)).map(([, msg]) => msg);
  const root = svg.match(/<svg\b[^>]*>/i);
  if (!root) {
    problems.push('has no <svg> root element');
  } else if (!/viewBox\s*=\s*["']0 0 512 512["']/.test(root[0])) {
    problems.push('root viewBox must be "0 0 512 512"');
  }
  return problems;
}
