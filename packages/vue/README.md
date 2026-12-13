# @codavaio/codava-payment-icons-vue

Vue 3 component for [Codava Payment Icons](https://github.com/codavaio/codava-payment-icons):
payment-method icons for Yemen and the Arab region with Arabic and English names.

[Browse the icons](https://codavaio.github.io/codava-payment-icons/) · [Full documentation](https://github.com/codavaio/codava-payment-icons#readme)

## Install

```sh
npm install @codavaio/codava-payment-icons-vue
```

With pnpm: `pnpm add @codavaio/codava-payment-icons-vue`. With Yarn: `yarn add @codavaio/codava-payment-icons-vue`. With Bun: `bun add @codavaio/codava-payment-icons-vue`.

## Use

```js
import { createPaymentIcons } from '@codavaio/codava-payment-icons-vue';

app.use(createPaymentIcons({ locale: () => i18n.global.locale.value }));
```

```vue
<PaymentIcon name="jawali" :size="40" />
```

The `alt` text follows the current locale. Slugs, URLs and the catalog come from
[`@codavaio/codava-payment-icons`](https://www.npmjs.com/package/@codavaio/codava-payment-icons).

## Licence and trademarks

MIT. Bank, wallet and card logos are trademarks of their owners; see
[TRADEMARKS.md](https://github.com/codavaio/codava-payment-icons/blob/main/TRADEMARKS.md).
