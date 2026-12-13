import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import sharp from 'sharp';
import {
  ROOT, CANVAS, ALLOWED_FILES, MAX_PNG_BYTES, MAX_SVG_BYTES,
  readJson, loadTaxonomy, loadIcons, svgProblems,
} from './icons.mjs';

const FREE_ARTWORK = new Set(['MIT', 'ISC', 'CC0-1.0']);

export async function validateIcons(icons = loadIcons(), taxonomy = loadTaxonomy()) {
  const errors = [];
  const fail = (rel, msg) => errors.push(`${rel}: ${msg}`);

  const ajv = new Ajv({ allErrors: true, strict: true });
  addFormats(ajv);
  const checkSchema = ajv.compile(readJson(join(ROOT, 'schema', 'meta.schema.json')));

  const regions = new Set(taxonomy.regions.map((r) => r.id));
  const categoryRegion = new Map(taxonomy.categories.map((c) => [c.id, c.region]));
  const names = new Map();

  for (const { meta, rel } of icons) {
    if (!names.has(meta.slug)) names.set(meta.slug, rel);
    else fail(rel, `slug "${meta.slug}" is already used by ${names.get(meta.slug)}`);
  }
  for (const { meta, rel } of icons) {
    for (const alias of meta.aliases ?? []) {
      if (names.has(alias)) fail(rel, `alias "${alias}" collides with ${names.get(alias)}`);
      else names.set(alias, rel);
    }
  }

  for (const { dir, rel, files, meta } of icons) {
    if (!checkSchema(meta)) {
      for (const e of checkSchema.errors) fail(rel, `meta.json${e.instancePath} ${e.message}`);
      continue;
    }

    if (!regions.has(meta.region)) fail(rel, `unknown region "${meta.region}"`);
    if (categoryRegion.get(meta.category) !== meta.region) {
      fail(rel, `category "${meta.category}" is not defined for region "${meta.region}" in data/taxonomy.json`);
    }
    const expected = `${meta.region}/${meta.category}/${meta.slug}`;
    if (rel !== expected) fail(rel, `folder must be icons/${expected}`);

    for (const f of files) if (!ALLOWED_FILES.has(f)) fail(rel, `unexpected file "${f}"`);
    for (const key of ['replaced_by', 'same_artwork_as']) {
      if (meta[key] && !icons.some((i) => i.meta.slug === meta[key])) {
        fail(rel, `${key} points to unknown slug "${meta[key]}"`);
      }
    }
    if (meta.status === 'legacy' && !meta.replaced_by && meta.category === 'legacy') {
      fail(rel, 'legacy identities must name their successor in replaced_by');
    }
    if (!meta.trademark && !FREE_ARTWORK.has(meta.artwork_license)) {
      fail(rel, `non-trademark icons need free artwork (MIT, ISC or CC0-1.0), got ${meta.artwork_license}`);
    }
    if (meta.trademark && !meta.source.page) {
      if (meta.source.kind !== 'maintainer-supplied') fail(rel, 'trademarked icons must cite source.page');
      else if (!meta.note) fail(rel, 'maintainer-supplied logos without source.page need a note');
    }

    if (!files.includes('icon.png')) {
      fail(rel, 'missing icon.png');
    } else {
      const png = join(dir, 'icon.png');
      const { format, width, height } = await sharp(png).metadata();
      if (format !== 'png') fail(rel, `icon.png is ${format}, not png`);
      if (width !== CANVAS || height !== CANVAS) fail(rel, `icon.png must be ${CANVAS}x${CANVAS}, got ${width}x${height}`);
      if (statSync(png).size > MAX_PNG_BYTES) fail(rel, `icon.png exceeds ${MAX_PNG_BYTES} bytes`);
    }

    const hasSvg = files.includes('icon.svg');
    if (hasSvg) {
      const svgPath = join(dir, 'icon.svg');
      for (const p of svgProblems(readFileSync(svgPath, 'utf8'))) fail(rel, `icon.svg ${p}`);
      if (statSync(svgPath).size > MAX_SVG_BYTES) fail(rel, `icon.svg exceeds ${MAX_SVG_BYTES} bytes`);
    }
    if (hasSvg !== (meta.source.resolution === 'native-vector')) {
      fail(rel, 'icon.svg must exist exactly when source.resolution is "native-vector"');
    }
  }

  return errors;
}
