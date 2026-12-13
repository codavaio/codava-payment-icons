import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { messages, translate } from '../../site/i18n.js';

export const SITE_URL = 'https://codavaio.github.io/codava-payment-icons/';
export const REPO_URL = 'https://github.com/codavaio/codava-payment-icons';
const NPM_URL = 'https://www.npmjs.com/package/@codavaio/codava-payment-icons';
const DEFAULT_LOCALE = 'ar';
const FAQ_KEYS = ['What', 'Formats', 'Use', 'PackageManagers', 'License', 'Request', 'Source'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const iconFile = (icon, format, size = 512) => (size === 512 ? `${icon.path}.${format}` : `${icon.path}-${size}.${format}`);

function replaceOnce(html, from, to) {
  if (!html.includes(from)) throw new Error(`site/index.html: "${from}" not found`);
  return html.replace(from, () => to);
}

function prerenderText(html, locale) {
  const t = (key) => translate(locale, key);
  return html
    .replace(/<([a-z0-9]+)\b([^>]*?)\sdata-i18n="([A-Za-z0-9_]+)"([^>]*)><\/\1>/g,
      (_, tag, before, key, after) => `<${tag}${before} data-i18n="${key}"${after}>${esc(t(key))}</${tag}>`)
    .replace(/\sdata-i18n-placeholder="([A-Za-z0-9_]+)"/g, (m, key) => `${m} placeholder="${esc(t(key))}"`)
    .replace(/\sdata-i18n-label="([A-Za-z0-9_]+)"/g, (m, key) => `${m} aria-label="${esc(t(key))}"`);
}

function prerenderGrid(icons, locale) {
  const other = locale === 'ar' ? 'en' : 'ar';
  return icons.map((icon) => `<li><a class="card" href="#${esc(icon.slug)}">`
    + `<span class="art"><img src="icons/${esc(iconFile(icon, 'webp', 128))}" alt="${esc(icon.name[locale])}" width="96" height="96" loading="lazy" decoding="async"></span>`
    + `<span class="name">${esc(icon.name[locale])}</span>`
    + `<span class="name-alt" lang="${other}" dir="${other === 'ar' ? 'rtl' : 'ltr'}">${esc(icon.name[other])}</span>`
    + `<code class="slug">${esc(icon.slug)}</code></a></li>`).join('\n');
}

function structuredData({ icons, version, cdn }) {
  const t = (key, locale = DEFAULT_LOCALE) => translate(locale, key);
  const org = { '@type': 'Organization', '@id': 'https://codava.io/#org', name: 'Codava', alternateName: 'كودافا', url: 'https://codava.io' };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebSite', '@id': `${SITE_URL}#website`, url: SITE_URL,
        name: t('title', 'en'), alternateName: t('title', 'ar'),
        description: t('metaDescription', 'en'), inLanguage: ['ar', 'en'], publisher: { '@id': org['@id'] },
      },
      {
        '@type': 'SoftwareSourceCode', '@id': `${REPO_URL}#code`, name: t('title', 'en'), alternateName: t('title', 'ar'),
        description: t('faqWhatA', 'en'), codeRepository: REPO_URL, url: SITE_URL, version,
        license: 'https://opensource.org/licenses/MIT', programmingLanguage: ['JavaScript', 'TypeScript', 'PHP'],
        runtimePlatform: ['Node.js', 'Browser', 'Vue', 'React', 'Laravel'], author: { '@id': org['@id'] },
        sameAs: [NPM_URL],
      },
      {
        '@type': 'Dataset', '@id': `${SITE_URL}#catalog`, name: `${t('title', 'en')} catalog`,
        alternateName: `فهرس ${t('title', 'ar')}`, description: t('metaDescription', 'en'), url: SITE_URL, version,
        keywords: ['Yemen payment methods', 'Yemeni banks logos', 'Yemen e-wallets', 'remittance networks', 'payment icons', 'أيقونات الدفع', 'شعارات البنوك اليمنية', 'المحافظ الإلكترونية في اليمن'],
        license: 'https://opensource.org/licenses/MIT', creator: { '@id': org['@id'] }, inLanguage: ['ar', 'en'],
        spatialCoverage: { '@type': 'Place', name: 'Yemen' },
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}catalog.json` },
          { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${SITE_URL}catalog.csv` },
        ],
      },
      {
        '@type': 'ItemList', '@id': `${SITE_URL}#icons`, name: t('title', 'en'), numberOfItems: icons.length,
        itemListElement: icons.map((icon, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': 'ImageObject', name: icon.name.en, alternateName: icon.name.ar,
            contentUrl: `${cdn}/${iconFile(icon, 'webp')}`, encodingFormat: 'image/webp', width: 512, height: 512,
          },
        })),
      },
      {
        '@type': 'FAQPage', '@id': `${SITE_URL}#faq`, inLanguage: DEFAULT_LOCALE,
        mainEntity: FAQ_KEYS.map((k) => ({
          '@type': 'Question', name: t(`faq${k}Q`),
          acceptedAnswer: { '@type': 'Answer', text: t(`faq${k}A`) },
        })),
      },
    ],
  };
}

function headTags({ icons, version, cdn }) {
  const t = (key) => translate(DEFAULT_LOCALE, key);
  const ld = JSON.stringify(structuredData({ icons, version, cdn })).replace(/</g, '\\u003c');
  return [
    `<link rel="canonical" href="${SITE_URL}">`,
    `<link rel="alternate" hreflang="ar" href="${SITE_URL}">`,
    `<link rel="alternate" hreflang="en" href="${SITE_URL}?lang=en">`,
    `<link rel="alternate" hreflang="x-default" href="${SITE_URL}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    `<meta name="keywords" content="${esc(['أيقونات الدفع', 'شعارات البنوك اليمنية', 'المحافظ الإلكترونية', 'جيب', 'فلوسك', 'جوالي', 'ون كاش', 'الكريمي', 'Yemen payment icons', 'Yemeni bank logos', 'Yemen e-wallet logos', 'remittance', 'SVG', 'WebP'].join(', '))}">`,
    '<meta name="author" content="Codava">',
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(t('title'))}">`,
    `<meta property="og:title" content="${esc(t('pageTitle'))}">`,
    `<meta property="og:description" content="${esc(t('metaDescription'))}">`,
    `<meta property="og:url" content="${SITE_URL}">`,
    `<meta property="og:image" content="${SITE_URL}og-image.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(t('title'))}">`,
    '<meta property="og:locale" content="ar_YE">',
    '<meta property="og:locale:alternate" content="en_US">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(t('pageTitle'))}">`,
    `<meta name="twitter:description" content="${esc(t('metaDescription'))}">`,
    `<meta name="twitter:image" content="${SITE_URL}og-image.png">`,
    '<link rel="alternate" type="text/plain" title="llms.txt" href="llms.txt">',
    `<script type="application/ld+json">${ld}</script>`,
  ].map((line) => `  ${line}\n`).join('');
}

async function ogImage(icons, iconsDir, out) {
  const cols = 8, rows = 4, cell = 140, tile = 124, art = 100;
  const picks = icons.filter((i) => i.status !== 'legacy').slice(0, cols * rows);
  const card = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}"><rect width="${tile}" height="${tile}" rx="18" fill="#fff" stroke="#e0e6f0" stroke-width="2"/></svg>`);
  const left = (1200 - cols * cell) / 2, top = (630 - rows * cell) / 2;
  const layers = [];
  for (const [n, icon] of picks.entries()) {
    const x = left + (n % cols) * cell + (cell - tile) / 2;
    const y = top + Math.floor(n / cols) * cell + (cell - tile) / 2;
    layers.push({ input: card, left: x, top: y });
    const img = await sharp(join(iconsDir, iconFile(icon, 'webp', 128))).resize(art, art, { fit: 'contain', background: '#0000' }).toBuffer();
    layers.push({ input: img, left: x + (tile - art) / 2, top: y + (tile - art) / 2 });
  }
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f3f5fa' } }).composite(layers).png().toFile(out);
}

function llmsTxt({ icons, taxonomy, version, cdn, full }) {
  const t = (key) => translate('en', key);
  const lines = [
    `# ${t('title')} (${translate('ar', 'title')})`,
    '',
    `> ${t('metaDescription')}`,
    '',
    `Version ${version}. ${icons.length} icons. Made by Codava (https://codava.io).`,
    '',
    ...FAQ_KEYS.flatMap((k) => [`**${t(`faq${k}Q`)}** ${t(`faq${k}A`)}`, '']),
    '## Use',
    '',
    `- CDN URL pattern: \`${cdn}/{region}/{category}/{slug}[-{size}].{webp|png|svg}\` (sizes 32, 64, 128, 256; no suffix = 512 px)`,
    '- npm: `npm install @codavaio/codava-payment-icons` (`iconUrl`, `getIcon`, `searchIcons`, typed `PaymentIconName`)',
    '- Vue 3: `npm install @codavaio/codava-payment-icons-vue` (`<PaymentIcon name="jaib" />`)',
    '- React: `npm install @codavaio/codava-payment-icons-react` (`<PaymentIcon name="jaib" />`)',
    '- Laravel: `composer require codavaio/payment-icons` (`<x-payment-icon name="jaib" />`)',
    '',
    '## Docs',
    '',
    `- [README](${REPO_URL}#readme): installation and usage`,
    `- [Arabic README](${REPO_URL}/blob/main/README.ar.md): التوثيق بالعربية`,
    `- [Icon browser](${SITE_URL}): search every icon by Arabic or English name`,
    `- [npm package](${NPM_URL}): JavaScript API and TypeScript types`,
    '',
    '## Data',
    '',
    `- [catalog.json](${SITE_URL}catalog.json): every icon with slug, Arabic and English names, region, category, formats and source`,
    `- [catalog.csv](${SITE_URL}catalog.csv): the same catalog as CSV`,
    `- [Full icon list](${SITE_URL}llms-full.txt): every icon name and URL as plain text`,
    '',
    '## Optional',
    '',
    `- [Trademarks](${REPO_URL}/blob/main/TRADEMARKS.md): bank, wallet and card logos belong to their owners`,
    `- [Contributing](${REPO_URL}/blob/main/CONTRIBUTING.md): how to request or add an icon`,
    '',
  ];
  if (full) {
    lines.push('## Icons', '');
    for (const region of taxonomy.regions) {
      for (const category of taxonomy.categories.filter((c) => c.region === region.id)) {
        const list = icons.filter((i) => i.region === region.id && i.category === category.id);
        if (!list.length) continue;
        lines.push(`### ${region.name.en} / ${category.name.en} (${region.name.ar} / ${category.name.ar})`, '');
        for (const icon of list) {
          const format = icon.formats.includes('svg') ? 'svg' : 'webp';
          lines.push(`- ${icon.name.en} (${icon.name.ar}), slug \`${icon.slug}\`: ${cdn}/${iconFile(icon, format)}`);
        }
        lines.push('');
      }
    }
  }
  return lines.join('\n');
}

export async function writeSiteSeo({ siteDir, iconsDir, icons, taxonomy, version }) {
  if (!messages[DEFAULT_LOCALE]) throw new Error(`site/i18n.js has no "${DEFAULT_LOCALE}" messages`);
  const cdn = `https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@${version.split('.')[0]}/icons`;
  const t = (key, params) => translate(DEFAULT_LOCALE, key, params);
  const indexPath = join(siteDir, 'index.html');

  let html = prerenderText(readFileSync(indexPath, 'utf8'), DEFAULT_LOCALE);
  const [before, after] = t('titleHeading', { brand: '\u0000' }).split('\u0000');
  html = replaceOnce(html, '<h1 id="title"></h1>', `<h1 id="title">${esc(before)}<a href="https://codava.io" target="_blank" rel="noopener">${esc(t('brand'))}</a>${esc(after ?? '')}</h1>`);
  html = replaceOnce(html, '<title></title>', `<title>${esc(t('pageTitle'))}</title>`);
  html = replaceOnce(html, '<meta name="description" content="">', `<meta name="description" content="${esc(t('metaDescription'))}">`);
  html = replaceOnce(html, '</head>', `${headTags({ icons, version, cdn })}</head>`);
  html = replaceOnce(html, '<p class="stats" id="stats"></p>', `<p class="stats" id="stats">${esc(t('stats', { count: icons.length, version }))}</p>`);
  html = replaceOnce(html, '<ul class="grid" id="grid"></ul>', `<ul class="grid" id="grid">\n${prerenderGrid(icons, DEFAULT_LOCALE)}\n</ul>`);
  writeFileSync(indexPath, html);

  await ogImage(icons, iconsDir, join(siteDir, 'og-image.png'));

  const today = new Date().toISOString().slice(0, 10);
  const alternates = [['ar', SITE_URL], ['en', `${SITE_URL}?lang=en`], ['x-default', SITE_URL]]
    .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${esc(href)}"/>`).join('\n');
  writeFileSync(join(siteDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[SITE_URL, `${SITE_URL}?lang=en`].map((loc) => `  <url>
    <loc>${esc(loc)}</loc>
    <lastmod>${today}</lastmod>
${alternates}
  </url>`).join('\n')}
</urlset>
`);
  writeFileSync(join(siteDir, 'robots.txt'), [
    ...['*', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']
      .flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']),
    `Sitemap: ${SITE_URL}sitemap.xml`,
    '',
  ].join('\n'));
  writeFileSync(join(siteDir, 'llms.txt'), llmsTxt({ icons, taxonomy, version, cdn, full: false }));
  writeFileSync(join(siteDir, 'llms-full.txt'), llmsTxt({ icons, taxonomy, version, cdn, full: true }));
}
