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

Releases are published to npm by GitHub Actions, never from a local machine. The packages are
large (about 25 MB for the core package), so a local `npm publish` is slow and can fail on a weak
connection; GitHub uploads them in seconds.

1. `npm run set-version -- 1.3.0`, then `npm install` and `npm run build`.
2. Add a `## 1.3.0` section to `CHANGELOG.md`; it becomes the GitHub release notes.
3. Run `npm run validate` and `npm test`, commit, push `main`, then tag and push the tag:
   `git tag v1.3.0 && git push origin v1.3.0`.
4. The release workflow builds, tests, **stages** the three npm packages and creates the GitHub
   release. Staged versions are uploaded but not public yet.
5. Approve each staged package with your security key. The workflow run's summary page lists the
   exact commands; `npm stage list <package>` shows them too:

   ```sh
   npm login                       # only when the saved login has expired (E401)
   npm stage approve <stage-id>    # once per package: core, vue, react
   ```

   The npm website can take a few minutes to show the new version of the core package.
6. Refresh jsDelivr so `@1` links serve the new files at once, passing the slugs that were added
   or changed: `npm run purge-cdn -- fad-wallet kuraimi-haseb`. Without slugs it refreshes only
   the catalog files.

The workflow publishes with npm trusted publishing, so no npm token is stored in GitHub. On
npmjs.com, each package (`@codavaio/codava-payment-icons`, `-vue`, `-react`) has this trusted
publisher under Settings → Trusted Publisher:

| Field | Value |
| --- | --- |
| Provider | GitHub Actions |
| Organization or user | `codavaio` |
| Repository | `codava-payment-icons` |
| Workflow filename | `release.yml` |
| Environment | `release` |
| Allow npm publish | unchecked, so every version waits for a human approval |

Publishing access is "Require two-factor authentication and disallow tokens". A new package
needs the same trusted publisher before the workflow can stage it.

If the workflow fails before staging, fix the cause on `main`, then move the tag to the fixed
commit with `git tag -f v1.3.0 && git push -f origin v1.3.0`. Only do this while the version is
not on npm; once a version is approved it cannot be published again, so release the next patch
instead.

To honour a removal request, release a patch without the icon; `@1` URLs drop it once jsDelivr
picks up the release. Older exact versions stay on npm; ask npm support and jsDelivr to remove
them if the request requires it.

Adding icons is a minor release, artwork or metadata fixes are patches, and renaming or
removing slugs is a major release.

By contributing you agree that your code and original artwork are released under the MIT
licence, and you confirm that third-party logos you add come from the source you cite.
Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).
