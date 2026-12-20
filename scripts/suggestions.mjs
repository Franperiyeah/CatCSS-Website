import { createRequire } from 'node:module';
const postcss = createRequire(import.meta.url)('postcss');

// Read the unminified build so merged selectors cannot hide individual declarations.
export function suggestions(css) {
  const base = {},
    variants = [],
    light = {},
    dark = {};
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    const decls = rule.nodes.filter((d) => d.type === 'decl');
    if (
      rule.selector === ':root' ||
      rule.selector === ':root[data-cat-theme=dark]' ||
      /^:root\[data-cat-theme=["']dark["']\]$/.test(rule.selector)
    ) {
      const theme = rule.selector === ':root' ? light : dark;
      for (const { prop, value } of decls) if (prop.startsWith('--cat-')) theme[prop] = value;
    }
    for (const s of rule.selectors) {
      const variant = s.match(/^\.([\w-]+)\\:(cat-[\w-]+)/);
      if (variant) {
        variants.push(variant[1] + ':' + variant[2]);
        continue;
      }
      if (s.includes('::')) continue;
      const match = s.match(/(?:^|\s)(?:[a-z]+)?(?:\.[\w-]+)*\.([\w-]+)(?=:|$)/);
      if (!match) continue;
      const name = match[1];
      if (
        name in base ||
        ['show', 'active', 'success', 'danger', 'info', 'warning', 'error', 'disabled'].includes(
          name,
        )
      )
        continue;
      const d =
        decls.find((x) => x.prop === 'background-color') ||
        decls.find((x) => !x.prop.startsWith('-')) ||
        decls[0];
      if (d) base[name] = [d.prop, d.value];
    }
  });
  const colors = {};
  for (const [name, [prop, value]] of Object.entries(base)) {
    if (!prop.includes('color')) continue;
    const resolve = (theme, v, depth = 0) => {
      if (depth > 8) return null;
      const token = v.match(/^var\((--[\w-]+)\)$/)?.[1];
      if (token) return resolve(theme, theme[token] || light[token] || '', depth + 1);
      return /^#[a-f\d]{3,8}$/i.test(v) ? v : null;
    };
    const pair = [resolve(light, value), resolve(dark, value)];
    if (pair.every(Boolean)) colors[name] = pair;
  }
  const keys = [...new Set(variants)];
  for (const name of keys) if (!base[name.split(':')[1]]) throw Error('Missing class for ' + name);
  return { base, variants: keys, colors };
}
