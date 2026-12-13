# @codavaio/codava-payment-icons

Payment-method icons for **Yemen and the Arab region**: banks, bank apps, wallets,
remittance networks, payment gateways, international card brands and generic payment
methods. Every icon has an Arabic and English name and the same 512 × 512 canvas.

[Browse the icons](https://codavaio.github.io/codava-payment-icons/) · [Full documentation](https://github.com/codavaio/codava-payment-icons#readme) · [العربية](https://github.com/codavaio/codava-payment-icons/blob/main/README.ar.md)

## Install

```sh
npm install @codavaio/codava-payment-icons
```

With pnpm: `pnpm add @codavaio/codava-payment-icons`. With Yarn: `yarn add @codavaio/codava-payment-icons`. With Bun: `bun add @codavaio/codava-payment-icons`.

## Use

```js
import { iconUrl, iconSources, getIcon, searchIcons } from '@codavaio/codava-payment-icons';

iconUrl('jaib', { size: 64 });                 // CDN URL of the 64 px WebP
iconUrl('visa', { format: 'svg' });            // SVG when available, WebP otherwise
getIcon('kuraimi-jawal').name.ar;              // "الكريمي جوال"
searchIcons('كريمي', { region: 'yemen' });     // Arabic or English search
```

Every `PaymentIconName` is typed, so your editor autocompletes slugs. To self-host, copy
`node_modules/@codavaio/codava-payment-icons/icons` into your public folder and pass `baseUrl`.

The package also ships `catalog.json`, an SVG sprite (`sprite.svg`) and the icon files
under `icons/` (WebP at 32–512 px, plus SVG where a true vector source exists).

Framework components: [`@codavaio/codava-payment-icons-vue`](https://www.npmjs.com/package/@codavaio/codava-payment-icons-vue),
[`@codavaio/codava-payment-icons-react`](https://www.npmjs.com/package/@codavaio/codava-payment-icons-react).

## Licence and trademarks

Code, catalog data and Codava-designed icons are MIT (see `LICENSE`). Icons from other
open-source sets keep their licences (see `NOTICE`). **Bank, wallet and card logos are
trademarks of their owners**: read `TRADEMARKS.md` before using them, and don't imply
endorsement.

Made by [Codava](https://codava.io).
