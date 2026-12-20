import { readFileSync } from 'node:fs';
export const states = ['hover', 'focus', 'focus-visible', 'active', 'disabled'];
const rules = new Map();
for (const file of ['shadows', 'borders', 'interaction', 'opacity', 'colors']) {
  const css = readFileSync(
    'node_modules/catcss/src/css/utilities/' + file + '.css',
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, name, body] of css.matchAll(/^\.(cat-[\w-]+)\s*(\{[^{}]+\})/gm)) {
    if (
      file === 'colors' ||
      /^cat-(?:shadow-|border(?:-0)?$|rounded-|cursor-|opacity-(?:50|75|100)$)/.test(name)
    )
      rules.set(name, body);
  }
}
export const stateNames = [...rules.keys()];
export async function stateCSS(minify) {
  const { transform } = await import('esbuild');
  const blocks = states.map((state) => {
    const guard = state === 'disabled' ? '' : ':where(:not(:disabled, [aria-disabled="true"]))';
    const css = [...rules]
      .map(([name, body]) => '.' + state + '\\:' + name + ':' + state + guard + body)
      .join('\n');
    return state === 'hover' ? '@media (hover: hover){' + css + '}' : css;
  });
  return (
    await transform('@layer cat-utilities{' + blocks.join('\n') + '}', {
      loader: 'css',
      minify,
      target: 'esnext',
      charset: 'utf8',
    })
  ).code;
}
