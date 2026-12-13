import { optimize } from 'svgo';

export function optimizeSvg(svg, idPrefix) {
  const out = optimize(svg, {
    multipass: true,
    plugins: [
      { name: 'preset-default', params: { overrides: { removeUnknownsAndDefaults: { keepRoleAttr: true } } } },
      { name: 'prefixIds', params: { prefix: idPrefix, delim: '-' } },
    ],
  }).data;
  // Only the root loses its fixed size; nested <svg> width/height position the artwork.
  return out.replace(/^<svg\b[^>]*>/, (root) => root.replace(/\s(?:width|height)="[^"]*"/g, ''));
}
