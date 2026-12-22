# Contributing

Thank you for helping. Icon requests and fixes from people who know their local payment
market are the most valuable contributions.

## Ground rules for icons

1. **Official sources only:** the owner's website, its official app-store listing, or a
   central-bank directory. Link it in `source.page`. A maintainer may add a logo received
   directly from its owner with `source.kind` set to `maintainer-supplied` and a `note`
   saying where it came from.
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
3. Commit, tag `v1.1.0` and push the tag. The release workflow stages the npm packages and
   creates the GitHub release.
4. Approve each staged package with 2FA: `npm stage list <package>`, then
   `npm stage approve <stage-id>`. jsDelivr serves the icons once the core package is approved.

The release workflow runs in the `release` environment and stages packages with npm trusted publishing:
each package lists `codavaio/codava-payment-icons`, workflow `release.yml`, environment `release`
as its trusted publisher on npmjs.com, so no npm token is stored in GitHub.

To honour a removal request, release a patch without the icon; `@1` URLs drop it once jsDelivr
picks up the release. Older exact versions stay on npm; ask npm support and jsDelivr to remove
them if the request requires it.

Adding icons is a minor release, artwork or metadata fixes are patches, and renaming or
removing slugs is a major release.

By contributing you agree that your code and original artwork are released under the MIT
licence, and you confirm that third-party logos you add come from the source you cite.
Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).
