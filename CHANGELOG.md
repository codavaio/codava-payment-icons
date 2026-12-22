# Changelog

This project follows [Semantic Versioning](https://semver.org/). Renaming or removing a
slug is a major release, adding icons is a minor release, and artwork or metadata fixes
are patch releases.

## 1.2.2

- PNG and WebP files of 55 icons now have a transparent background. White backgrounds, white
  frames and light app tiles were removed, and white inside the logos (letter counters, circles,
  shapes) is transparent too. Logos keep their size and are only re-centred.
- The UnionPay, PayPal and Alipay SVGs no longer draw a white rectangle behind the logo.

## 1.2.1

- Remove `aden-bank-mobile` (بنك عدن موبايل): it duplicated `aden-bank`, now Aden Islamic Bank
  (بنك عدن الإسلامي). The slug stays as an alias, so `iconUrl('aden-bank-mobile')` and the
  components return the `aden-bank` icon; direct file links to `bank-apps/aden-bank-mobile` stop
  working in this version.

## 1.2.0

- Add `fad-wallet` (Fad Wallet, محفظة فاد) by First Aden Islamic Bank and `kuraimi-haseb`
  (Kuraimi Haseb, كريمي - حاسب) with an SVG from its vector logo.
- `aden-bank` is now Aden Islamic Bank (بنك عدن الإسلامي) with its current logo. The new logo is a
  raster file, so `aden-bank` no longer ships an SVG; `format: 'svg'` falls back to WebP.
- `karam` shows the Karam wallet logo in place of the placeholder tile.
- `cash-wallet` shows the current Cash logo.
- `dafaa` is now named Dafaa Wallet (محفظة دفع).

## 1.1.1

- `rts` now shows the RTS logo (Revolution of Technical Solutions) in place of the placeholder tile.

## 1.1.0

- Add `karam` (Karam wallet) and `rts` (RTS gateway by Tharwatt) to Yemen. Both are neutral
  placeholder tiles until an official logo is published.
- WeNet's Arabic name is now وي نت.
- The icon site ships its content as plain HTML, with a bilingual FAQ, structured data, a
  sitemap and `llms.txt`.

## 1.0.0

First public release.

- 152 icons: 118 Yemeni, 21 international, 13 generic payment methods.
- WebP and PNG at 32 to 512 px, SVG for 31 icons with a true vector source, and an SVG sprite.
- Arabic and English names, source and rights information for every icon in `catalog.json` and `catalog.csv`.
- Packages: `@codavaio/codava-payment-icons`, `@codavaio/codava-payment-icons-vue`, `@codavaio/codava-payment-icons-react`.
- File paths drop the `payment-icons/v1/` prefix used by the internal 1.0 pack. Slugs are unchanged.
- Icons are served from jsDelivr: `https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons/…`.
- `mada` and `wasil` are not included until an official source with clear terms is available.
