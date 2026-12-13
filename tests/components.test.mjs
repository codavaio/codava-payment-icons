import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PaymentIcon as VueIcon, createPaymentIcons } from '../packages/vue/index.js';
import { PaymentIcon as ReactIcon, PaymentIconsProvider } from '../packages/react/index.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons';

test('Vue component renders a sized, localised image', async () => {
  const app = createSSRApp({ render: () => h(VueIcon, { name: 'jaib', size: 40, class: 'x' }) });
  app.use(createPaymentIcons({ locale: () => 'ar' }));
  const html = await renderToString(app);
  assert.match(html, new RegExp(`src="${CDN}/yemen/wallets/jaib-64.webp"`));
  assert.match(html, /jaib-128\.webp 2x/);
  assert.match(html, /alt="جيب"/);
  assert.match(html, /width="40"/);
  assert.match(html, /class="x"/);
});

test('Vue component renders nothing for unknown icons', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const html = await renderToString(createSSRApp({ render: () => h(VueIcon, { name: 'nope' }) }));
  assert.equal(html, '<!---->');
});

test('React component honours provider options and props', () => {
  const html = renderToStaticMarkup(createElement(PaymentIconsProvider, { baseUrl: '/pi', locale: 'en' },
    createElement(ReactIcon, { name: 'visa', format: 'svg', className: 'logo' })));
  assert.match(html, /src="\/pi\/international\/brands\/visa.svg"/);
  assert.match(html, /alt="Visa"/);
  assert.match(html, /class="logo"/);
  assert.doesNotMatch(html, /srcSet|srcset/);
});

test('React component renders nothing for unknown icons', (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.equal(renderToStaticMarkup(createElement(ReactIcon, { name: 'nope' })), '');
});
