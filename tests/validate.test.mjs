import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ICONS_DIR, loadIcons, svgProblems } from '../scripts/lib/icons.mjs';
import { validateIcons } from '../scripts/lib/validate.mjs';

const svg = (body, viewBox = '0 0 512 512') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;

test('clean SVGs pass, including local url(#id) references', () => {
  assert.deepEqual(svgProblems(svg('<defs><clipPath id="a"/></defs><g clip-path="url(#a)"><path d="M0 0h1"/></g>')), []);
});

test('unsafe or invalid SVGs are rejected', () => {
  const cases = {
    'contains <script>': svg('<script>alert(1)</script>'),
    'contains an inline event handler': svg('<rect onload="x()"/>'),
    'references an external resource': svg('<use href="https://evil.test/a.svg#x"/>'),
    'uses a non-local url()': svg('<rect style="fill:url(https://evil.test/x)"/>'),
    'contains <foreignObject>': svg('<foreignObject/>'),
    'embeds a raster <image>; ship it as icon.png instead': svg('<image href="#a"/>'),
    'root viewBox must be "0 0 512 512"': svg('<path d="M0 0"/>', '0 0 24 24'),
    'contains a DOCTYPE or ENTITY declaration': `<!DOCTYPE svg [<!ENTITY x "y">]>${svg('')}`,
  };
  for (const [message, input] of Object.entries(cases)) {
    assert.ok(svgProblems(input).includes(message), `expected "${message}"`);
  }
});

test('the repository icons are valid', async () => {
  assert.deepEqual(await validateIcons(), []);
});

test('metadata mistakes are reported', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'payment-icons-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const fixture = join(dir, 'yemen', 'wallets');
  cpSync(join(ICONS_DIR, 'yemen', 'wallets', 'jaib'), join(fixture, 'jaib'), { recursive: true });
  cpSync(join(ICONS_DIR, 'yemen', 'wallets', 'jawali'), join(fixture, 'jawali'), { recursive: true });

  const jawaliMeta = join(fixture, 'jawali', 'meta.json');
  const meta = JSON.parse(readFileSync(jawaliMeta, 'utf8'));
  writeFileSync(jawaliMeta, JSON.stringify({ ...meta, slug: 'jaib', replaced_by: 'ghost', aliases: ['jaib'], source: { ...meta.source, page: null } }));
  writeFileSync(join(fixture, 'jaib', 'notes.txt'), 'x');

  const errors = (await validateIcons(loadIcons(dir))).join('\n');
  assert.match(errors, /trademarked icons must cite source.page/);
  assert.match(errors, /slug "jaib" is already used/);
  assert.match(errors, /alias "jaib" collides/);
  assert.match(errors, /replaced_by points to unknown slug "ghost"/);
  assert.match(errors, /folder must be icons\/yemen\/wallets\/jaib/);
  assert.match(errors, /unexpected file "notes.txt"/);
});
