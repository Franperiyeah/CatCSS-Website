import { readFileSync } from 'node:fs';
const read = (file) => readFileSync('node_modules/catcss/src/css/' + file + '.css', 'utf8');
export const points = [
  ...read('tokens/breakpoints')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/--cat-breakpoint-([\w-]+):\s*(\d+)px\s*;/g),
]
  .map(([, name, n]) => [name, Number(n)])
  .sort((a, b) => a[1] - b[1]);
if (
  points.map(([name]) => name).join() !== 'sm,md,lg,xl' ||
  new Set(points.map(([, n]) => n)).size !== points.length
)
  throw Error('Check CatCSS breakpoint tokens');
const families = ['display', 'flex', 'spacing', 'sizing'];
const rules = families
  .map((file) => read('utilities/' + file).replace(/\/\*[\s\S]*?\*\//g, ''))
  .join('\n');
// Only prefix the utility itself. Keep contextual selectors such as :is(.grid, .card-row).
const pattern = /\.(cat-[\w-]+)(?::is\(\.grid,\s*\.card-row\))?\s*\{[^{}]+\}/g;
if (rules.replace(pattern, '').trim())
  throw Error('Unsupported responsive utility selector. Check scripts/responsive.mjs');
export const names = [...new Set([...rules.matchAll(pattern)].map((m) => m[1]))];
export async function responsiveCSS(minify) {
  const { transform } = await import('esbuild');
  const blocks = points
    .map(
      ([prefix, width]) =>
        '@media (width >= ' +
        width +
        'px){' +
        rules.replace(pattern, (rule) => '.' + prefix + '\\:' + rule.slice(1)) +
        '}',
    )
    .join('\n');
  return (
    await transform('@layer cat-utilities{' + blocks + '}', {
      loader: 'css',
      minify,
      target: 'esnext',
      charset: 'utf8',
    })
  ).code;
}
