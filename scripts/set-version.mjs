// Usage: node scripts/set-version.mjs 1.1.0
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/icons.mjs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  console.error('Usage: node scripts/set-version.mjs <major.minor.patch>');
  process.exit(1);
}
const range = `^${version.split('.')[0]}.0.0`;

for (const file of ['package.json', 'packages/core/package.json', 'packages/vue/package.json', 'packages/react/package.json']) {
  const path = join(ROOT, file);
  const pkg = JSON.parse(readFileSync(path, 'utf8'));
  pkg.version = version;
  if (pkg.dependencies?.['@codavaio/codava-payment-icons']) pkg.dependencies['@codavaio/codava-payment-icons'] = range;
  writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);
}
console.log(`Set version ${version}. Run npm install, npm run build, update CHANGELOG.md, then tag v${version}; see "Releases" in CONTRIBUTING.md.`);
