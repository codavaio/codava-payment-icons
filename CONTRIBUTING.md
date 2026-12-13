# Contributing

Thank you for helping. Icon requests and fixes from people who know their local payment
market are the most valuable contributions.

## Ground rules for icons

1. **Official sources only:** the owner's website, its official app-store listing, or a
   central-bank directory. Link it in `source.page`.
2. **Never redraw a logo.** No AI generation, no tracing that changes letterforms or colours.
   Only the canvas and padding are adjusted.
3. **SVG only for true vectors.** If the owner publishes only a raster image, contribute
   `icon.png` alone.
4. **Slugs are permanent.** Use lowercase English kebab-case (`kuraimi-jawal`). Renaming or
   removing a slug needs a major release, so think twice.
5. A logo in this library identifies a payment method; it does not claim the service is
   available. Keep descriptions factual.

## Adding an icon

```text
icons/{region}/{category}/{slug}/
  meta.json   required, validated against schema/meta.schema.json
  icon.png    required, 512 × 512 PNG with transparency
  icon.svg    optional, root viewBox "0 0 512 512"
```

Keep the artwork inside the central 448 × 448 safe area and keep its proportions: a wide logo
stays wide inside the square. White logos may sit on a navy backplate; set `"backplate": "navy"`.

Copy an existing `meta.json` from the same category and edit it. Regions and categories are
defined in `data/taxonomy.json`; adding a new country or category is a change to that file.

## Local setup

```sh
npm install
npm run validate       # schema, files, sizes, SVG safety
npm run build          # dist/, npm package files, Laravel catalog
npm test
npm run serve          # documentation site at http://localhost:4173
node scripts/contact-sheet.mjs jaib visa   # preview icons on light and dark
composer install && composer test          # Laravel package
```

Commit `packages/laravel/resources/catalog.json` when it changes; CI checks it is up to date.

## Releases (maintainers)

1. `node scripts/set-version.mjs 1.1.0`, then `npm install` and `npm run build`.
2. Add a `## 1.1.0` section to `CHANGELOG.md`.
3. Commit, tag `v1.1.0` and push the tag. The release workflow publishes the npm packages,
   uploads the icons to `cdn.codava.io` (`payment-icons/1.1.0/` and `payment-icons/1/`) and
   creates the GitHub release; Packagist updates from the tag.

The release workflow runs in the `release` environment and needs the secrets `NPM_TOKEN`,
`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_ZONE_ID`,
`CLOUDFLARE_API_TOKEN` and the variable `R2_BUCKET`.

To honour a removal request, release a patch without the icon; the `1/` path drops it on
upload. Delete it by hand from older exact-version folders in the bucket.

Adding icons is a minor release, artwork or metadata fixes are patches, and renaming or
removing slugs is a major release.

By contributing you agree that your code and original artwork are released under the MIT
licence, and you confirm that third-party logos you add come from the source you cite.
Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).
