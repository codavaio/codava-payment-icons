import { loadIcons } from './lib/icons.mjs';
import { validateIcons } from './lib/validate.mjs';

const icons = loadIcons();
const errors = await validateIcons(icons);

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) in ${icons.length} icons.`);
  process.exit(1);
}
console.log(`${icons.length} icons valid.`);
