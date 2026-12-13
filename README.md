# Codava Payment Icons

[العربية](README.ar.md) · [Browse the icons](https://codavaio.github.io/payment-icons/) · [Request an icon](https://github.com/codavaio/payment-icons/issues/new?template=request-icon.yml)

Payment-method icons for **Yemen and the Arab region**: banks, bank apps, wallets,
remittance networks, payment gateways, international card brands and generic payment
methods. Every icon has an **Arabic and English name**, a documented source, and the
same 512 × 512 canvas, so a row of logos lines up without hand-tuning.

| Region | Icons |
| --- | --- |
| Yemen: banks, bank apps, wallets, remittance networks, gateways, payment services | 120 |
| International: card brands, wallets and transfers | 21 |
| Generic methods: cash, bank transfer, cash on delivery, QR, POS… | 13 |

Formats: **WebP** and **PNG** at 32, 64, 128, 256 and 512 px for every icon, plus
**SVG** wherever a true vector source exists. Raster logos are never wrapped in SVG.

## Use it

### Plain HTML (CDN, no install)

```html
<img
  src="https://cdn.codava.io/payment-icons/1/yemen/wallets/jaib-64.webp"
  srcset="https://cdn.codava.io/payment-icons/1/yemen/wallets/jaib-128.webp 2x"
  alt="Jaib" width="48" height="48" style="object-fit: contain">
```

URL pattern: `https://cdn.codava.io/payment-icons/{version}/{region}/{category}/{slug}[-{size}].{webp|png|svg}`.
Without a size suffix you get 512 px. `{version}` is either the major (`1`, follows every 1.x
release) or an exact version (`1.0.0`, never changes). Every release is also mirrored on
jsDelivr from npm: `https://cdn.jsdelivr.net/npm/@codavaio/payment-icons@1/icons/…`. Find every slug on the [icon site](https://codavaio.github.io/payment-icons/)
or in `catalog.json`.

### JavaScript

```sh
npm install @codavaio/payment-icons
```

```js
import { iconUrl, iconSources, getIcon, searchIcons } from '@codavaio/payment-icons';

iconUrl('jaib', { size: 64 });                 // CDN URL of the 64 px WebP
iconUrl('visa', { format: 'svg' });            // SVG when available, WebP otherwise
getIcon('kuraimi-jawal').name.ar;              // "الكريمي جوال"
searchIcons('كريمي', { region: 'yemen' });     // Arabic or English search
```

Every `PaymentIconName` is typed, so your editor autocompletes slugs. To self-host,
copy `node_modules/@codavaio/payment-icons/icons` into your public folder and pass
`baseUrl`.

### Vue 3

```sh
npm install @codavaio/payment-icons-vue
```

```js
import { createPaymentIcons } from '@codavaio/payment-icons-vue';

app.use(createPaymentIcons({ locale: () => i18n.global.locale.value }));
```

```vue
<PaymentIcon name="jawali" :size="40" />
```

### React

```sh
npm install @codavaio/payment-icons-react
```

```jsx
import { PaymentIcon, PaymentIconsProvider } from '@codavaio/payment-icons-react';

<PaymentIconsProvider locale="ar">
  <PaymentIcon name="one-cash" size={40} />
</PaymentIconsProvider>
```

### Laravel

```sh
composer require codavaio/payment-icons
```

```blade
<x-payment-icon name="floosak" :size="40" />
<img src="{{ payment_icon_url('visa', format: 'svg') }}" alt="Visa">
```

The `alt` text follows `app()->getLocale()`. Publish the config with
`php artisan vendor:publish --tag=payment-icons-config` to point `base_url` at your
own CDN or at `public/vendor/payment-icons`.

### Download

Every [GitHub release](https://github.com/codavaio/payment-icons/releases) has a ZIP
with all formats and sizes, `catalog.json`, `catalog.csv` (opens in Excel with Arabic
names) and an SVG sprite.

## Catalog

`catalog.json` is the machine-readable index. Useful fields:

| Field | Meaning |
| --- | --- |
| `slug`, `aliases` | Stable identifier. Slugs never change within a major version. |
| `name.en`, `name.ar` | Display names |
| `region`, `category`, `path` | Grouping and file location |
| `formats` | `svg` (only if a true vector exists), `webp`, `png` |
| `status`, `replaced_by` | `legacy` icons are former identities. Use the replacement. |
| `trademark`, `artwork_license`, `verified_by_owner` | Rights information, see below |
| `source` | Where the artwork came from, original size, and the date it was checked |

## Licence and trademarks

- Code, build tooling, catalog data and Codava-designed icons: **MIT** ([LICENSE](LICENSE)).
- Icons from other open-source sets keep their licences ([NOTICE](NOTICE)).
- **Bank, wallet and card logos are trademarks of their owners.** They are included so
  apps can show which payment methods they accept. Read [TRADEMARKS.md](TRADEMARKS.md)
  before using them, and don't imply endorsement.
- An icon in this library is not evidence that a service is available, supported or
  integrated anywhere.

Brand owners can send official artwork, ask for corrections or ask for removal via the
[brand-owner form](https://github.com/codavaio/payment-icons/issues/new?template=brand-owner.yml).

## Contributing

New icons need a public, official source. See [CONTRIBUTING.md](CONTRIBUTING.md). Security
issues: [SECURITY.md](SECURITY.md).

Made by [Codava](https://codava.io).
