## What changes

<!-- New icons, artwork fixes, metadata corrections or code changes. -->

## Checklist for icon changes

- [ ] Each icon has its own folder `icons/{region}/{category}/{slug}/` with `meta.json` and `icon.png` (512 × 512).
- [ ] `icon.svg` is added only when the source is a true vector, and it is not a traced or AI-redrawn logo.
- [ ] `source.page` links to the owner's official site, official app-store page or a central-bank directory.
- [ ] The logo's text and colours are unchanged; only padding and canvas were adjusted.
- [ ] `npm run validate` and `npm test` pass, and the CI contact sheet looks right on light and dark backgrounds.
- [ ] No existing slug was renamed or removed (that needs a major release).
