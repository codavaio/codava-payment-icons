import { messages, translate } from './i18n.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons';
const SIZES = [32, 64, 128, 256, 512];
const $ = (sel) => document.querySelector(sel);

const state = {
  locale: new URLSearchParams(location.search).get('lang') ?? localStorage.getItem('pi-locale') ?? (navigator.language?.startsWith('ar') ? 'ar' : 'en'),
  query: '',
  region: '',
  category: '',
  bg: localStorage.getItem('pi-bg') ?? 'checker',
  pm: localStorage.getItem('pi-pm') ?? 'npm',
};
let catalog;

const t = (key, params) => translate(state.locale, key, params);
const label = (obj) => obj[state.locale] ?? obj.en;

const normalize = (s) =>
  s.toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\s_-]+/g, ' ')
    .trim();

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

function file(icon, format, size = 512) {
  return size === 512 ? `${icon.path}.${format}` : `${icon.path}-${size}.${format}`;
}

function applyLocale() {
  document.documentElement.lang = state.locale;
  document.documentElement.dir = state.locale === 'ar' ? 'rtl' : 'ltr';
  document.title = t('pageTitle');
  const [before, after] = t('titleHeading', { brand: '\u0000' }).split('\u0000');
  $('#title').replaceChildren(before, el('a', { href: 'https://codava.io', target: '_blank', rel: 'noopener', text: t('brand') }), after ?? '');
  document.querySelector('meta[name="description"]').content = t('metaDescription');
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const text = t(node.dataset.i18n);
    if (text) node.textContent = text;
  }
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = t(node.dataset.i18nPlaceholder);
  for (const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', t(node.dataset.i18nLabel));
  for (const node of document.querySelectorAll('[data-i18n-alt]')) node.alt = t(node.dataset.i18nAlt);
  $('#stats').textContent = t('stats', { count: catalog.icons.length, version: catalog.version });
  for (const box of document.querySelectorAll('.install .code')) {
    box.querySelector('.code-bar')?.remove();
    const pre = box.querySelector('pre');
    const bar = el('div', { class: 'code-bar' });
    if (box.dataset.package) {
      bar.append(el('div', { class: 'pm', role: 'group', 'aria-label': t('packageManager') },
        Object.keys(INSTALL).map((pm) => el('button', { type: 'button', 'data-pm': pm, 'aria-pressed': String(pm === state.pm), text: pm, onclick: () => setPm(pm) }))));
    }
    bar.append(copyButton(() => pre.textContent));
    box.prepend(bar);
  }
  setPm(state.pm);
  fillSelects();
}

function fillSelects() {
  const region = $('#region');
  region.replaceChildren(
    el('option', { value: '', text: t('allRegions') }),
    ...catalog.regions.map((r) => el('option', { value: r.id, text: label(r.name), selected: r.id === state.region })),
  );
  const category = $('#category');
  const cats = catalog.categories.filter((c) => !state.region || c.region === state.region);
  if (!cats.some((c) => c.id === state.category)) state.category = '';
  category.replaceChildren(
    el('option', { value: '', text: t('allCategories') }),
    ...cats.map((c) => el('option', { value: c.id, text: label(c.name), selected: c.id === state.category })),
  );
}

function matches(icon, terms) {
  if (state.region && icon.region !== state.region) return false;
  if (state.category && icon.category !== state.category) return false;
  if (!terms.length) return true;
  const haystack = normalize([icon.slug, icon.name.en, icon.name.ar, ...icon.aliases,
    ...icon.keywords.en, ...icon.keywords.ar, icon.owner ?? ''].join(' '));
  return terms.every((term) => haystack.includes(term));
}

function badges(icon) {
  const list = [];
  if (icon.formats.includes('svg')) list.push(el('span', { class: 'badge vector', text: t('vector') }));
  if (icon.status === 'legacy') list.push(el('span', { class: 'badge legacy', text: t('legacy') }));
  if (icon.source.resolution === 'limited-original-resolution') list.push(el('span', { class: 'badge lowres', text: t('lowRes') }));
  if (icon.verified_by_owner) list.push(el('span', { class: 'badge verified', text: t('verified') }));
  return list;
}

function render() {
  const terms = normalize(state.query).split(' ').filter(Boolean);
  const list = catalog.icons.filter((icon) => matches(icon, terms));
  const other = state.locale === 'ar' ? 'en' : 'ar';
  $('#grid').replaceChildren(...list.map((icon) =>
    el('li', {}, el('button', { type: 'button', class: 'card', onclick: () => openDetail(icon) }, [
      el('span', { class: 'art' }, el('img', {
        src: `icons/${file(icon, 'webp', 128)}`,
        srcset: `icons/${file(icon, 'webp', 128)} 1x, icons/${file(icon, 'webp', 256)} 2x`,
        alt: '', width: 96, height: 96, loading: 'lazy', decoding: 'async',
      })),
      el('span', { class: 'name', text: label(icon.name) }),
      el('span', { class: 'name-alt', lang: other, dir: other === 'ar' ? 'rtl' : 'ltr', text: icon.name[other] }),
      el('code', { class: 'slug', text: icon.slug }),
      el('span', { class: 'badges' }, badges(icon)),
    ]))));
  $('#count').textContent = t('results', { count: list.length });
  $('#empty').hidden = list.length > 0;
}

const INSTALL = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add' };

function setPm(pm) {
  state.pm = INSTALL[pm] ? pm : 'npm';
  localStorage.setItem('pi-pm', state.pm);
  for (const box of document.querySelectorAll('.install .code[data-package]')) {
    box.querySelector('code').textContent = `${INSTALL[state.pm]} ${box.dataset.package}`;
  }
  for (const b of document.querySelectorAll('.pm button')) b.setAttribute('aria-pressed', String(b.dataset.pm === state.pm));
}

function copyButton(text) {
  const btn = el('button', { type: 'button', class: 'copy', text: t('copy') });
  btn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(typeof text === 'function' ? text() : text);
    btn.textContent = t('copied');
    setTimeout(() => { btn.textContent = t('copy'); }, 1500);
  });
  return btn;
}

function snippets(icon) {
  const alt = label(icon.name);
  const url64 = `${CDN}/${file(icon, 'webp', 64)}`;
  const url128 = `${CDN}/${file(icon, 'webp', 128)}`;
  return [
    ['URL', `${CDN}/${file(icon, icon.formats.includes('svg') ? 'svg' : 'webp')}`],
    ['HTML', `<img src="${url64}" srcset="${url128} 2x" alt="${alt}" width="48" height="48" style="object-fit:contain">`],
    ['Vue', `<PaymentIcon name="${icon.slug}" :size="48" />`],
    ['React', `<PaymentIcon name="${icon.slug}" size={48} />`],
  ];
}

function openDetail(icon) {
  const dialog = $('#detail');
  const other = state.locale === 'ar' ? 'en' : 'ar';
  $('#detail-img').src = `icons/${file(icon, icon.formats.includes('svg') ? 'svg' : 'webp')}`;
  $('#detail-img').alt = label(icon.name);
  $('#detail-title').textContent = label(icon.name);
  $('#detail-subtitle').textContent = icon.name[other];
  $('#detail-subtitle').lang = other;
  $('#detail-badges').replaceChildren(...badges(icon));

  const category = catalog.categories.find((c) => c.id === icon.category);
  const region = catalog.regions.find((r) => r.id === icon.region);
  const rows = [
    [t('slug'), el('code', { text: icon.slug })],
    [t('category'), `${label(region.name)} / ${label(category.name)}`],
  ];
  if (icon.owner) rows.push([t('owner'), icon.owner]);
  if (icon.replaced_by) {
    const next = catalog.icons.find((i) => i.slug === icon.replaced_by);
    rows.push([t('replacedBy'), el('a', { href: `#${next.slug}`, text: label(next.name) })]);
  }
  $('#detail-meta').replaceChildren(...rows.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', {}, v)]));

  const links = [];
  if (icon.formats.includes('svg')) links.push(el('a', { class: 'btn small', href: `icons/${file(icon, 'svg')}`, download: `${icon.slug}.svg`, text: 'SVG' }));
  for (const format of ['webp', 'png']) {
    for (const size of SIZES) {
      links.push(el('a', {
        class: `btn small${size === 512 ? '' : ' quiet'}`,
        href: `icons/${file(icon, format, size)}`,
        download: size === 512 ? `${icon.slug}.${format}` : `${icon.slug}-${size}.${format}`,
        text: `${format.toUpperCase()} ${size}`,
      }));
    }
  }
  $('#detail-downloads').replaceChildren(...links);

  $('#detail-snippets').replaceChildren(...snippets(icon).map(([name, code]) =>
    el('div', { class: 'snippet' }, [
      el('span', { class: 'snippet-label', text: name }),
      el('pre', { dir: 'ltr' }, el('code', { text: code })),
      copyButton(code),
    ])));

  $('#detail-rights').textContent = icon.trademark
    ? t('trademarkNotice')
    : t('freeArtwork', { license: icon.artwork_license });
  const src = $('#detail-source');
  src.replaceChildren();
  if (icon.source.page) src.append(el('a', { href: icon.source.page, rel: 'noopener', target: '_blank', text: t('source') }), ' · ');
  const ltr = (text) => el('bdi', { dir: 'ltr', text });
  const [checkedBefore, checkedAfter] = t('checkedOn', { date: '\u0000' }).split('\u0000');
  const [sizeBefore, sizeAfter] = t('originalSize', { size: '\u0000' }).split('\u0000');
  src.append(checkedBefore, ltr(icon.source.checked_on), checkedAfter, ' · ',
    sizeBefore, ltr(icon.source.original_size.join('×')), sizeAfter);
  $('#detail-owner-link').hidden = !icon.trademark;

  if (location.hash !== `#${icon.slug}`) history.replaceState(null, '', `#${icon.slug}`);
  if (!dialog.open) dialog.showModal();
}

function setBg(bg) {
  state.bg = bg;
  localStorage.setItem('pi-bg', bg);
  document.body.dataset.bg = bg;
  for (const b of document.querySelectorAll('.segmented button')) b.setAttribute('aria-pressed', String(b.dataset.bg === bg));
}

function openFromHash() {
  const slug = decodeURIComponent(location.hash.slice(1));
  const icon = catalog.icons.find((i) => i.slug === slug || i.aliases.includes(slug));
  if (icon) openDetail(icon);
}

async function init() {
  catalog = await (await fetch('catalog.json')).json();
  if (!messages[state.locale]) state.locale = 'en';
  applyLocale();
  setBg(state.bg);
  render();

  $('#search').addEventListener('input', (e) => { state.query = e.target.value; render(); });
  $('#region').addEventListener('change', (e) => { state.region = e.target.value; fillSelects(); render(); });
  $('#category').addEventListener('change', (e) => { state.category = e.target.value; render(); });
  for (const b of document.querySelectorAll('.segmented button')) b.addEventListener('click', () => setBg(b.dataset.bg));
  $('#lang-toggle').addEventListener('click', () => {
    state.locale = state.locale === 'ar' ? 'en' : 'ar';
    localStorage.setItem('pi-locale', state.locale);
    const url = new URL(location.href);
    url.searchParams.set('lang', state.locale);
    history.replaceState(null, '', url);
    applyLocale();
    render();
    $('#detail').close();
  });
  $('#detail').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

init();
