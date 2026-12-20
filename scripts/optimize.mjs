import { createRequire } from 'node:module';
import {
  readFileSync,
  writeFileSync,
  readdirSync,
  lstatSync,
  existsSync,
  mkdirSync,
} from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
const require = createRequire(import.meta.url);
const postcss = require('postcss');
const { transformSync } = require('esbuild');
const read = (f) => readFileSync(f, 'utf8');
const marker =
  '/*! CatCSS optimized | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */';
const token = /(?:[\w-]+:)?cat-[\w-]+/g;
export function optimize(css, content, keep = []) {
  const used = new Set(content.match(token) || []);
  const available = new Set();
  const root = postcss.parse(css);
  const candidates = [];
  root.walkAtRules('layer', (layer) => {
    if (layer.params !== 'cat-utilities') return;
    layer.walkRules((rule) => {
      // Only prune rules whose every selector begins with a CatCSS utility.
      const names = rule.selectors.map((s) =>
        s.match(/^\.((?:[\w-]+\\:)?cat-[\w-]+)(?=[:.\s[]|$)/)?.[1]?.replace('\\:', ':'),
      );
      if (!names.length || names.some((n) => !n)) return;
      for (const n of names) available.add(n);
      candidates.push([rule, names]);
    });
  });
  if (!available.size) throw Error('Missing utility layer. Run npm run build first.');
  for (const n of keep) {
    if (!available.has(n)) throw Error('Unknown --keep class: ' + n);
    used.add(n);
  }
  for (const [rule, names] of candidates) if (!names.some((n) => used.has(n))) rule.remove();
  for (const kind of ['media', 'layer'])
    root.walkAtRules(kind, (a) => {
      if (a.nodes?.every((n) => n.type === 'comment')) a.remove();
    });
  const code = transformSync(root.toString(), {
    loader: 'css',
    minify: true,
    target: 'esnext',
    legalComments: 'none',
    charset: 'utf8',
  }).code;
  return {
    css: marker + '\n' + code,
    count: [...available].filter((n) => used.has(n)).length,
    total: available.size,
  };
}
function scan(file, files) {
  const stat = lstatSync(file);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    for (const name of readdirSync(file).sort())
      if (!['node_modules', '.git', 'dist', 'coverage', 'test-results'].includes(name))
        scan(join(file, name), files);
  } else if (stat.isFile() && /\.(html?|tpl|[cm]?[jt]sx?|vue|svelte|astro|mdx?|php)$/i.test(file))
    files.add(resolve(file));
}
export function generate(inputs, out, keep = [], source = 'node_modules/catcss/dist/catcss.css') {
  const files = new Set();
  for (const f of inputs) scan(f, files);
  if (!files.size) throw Error('Provide at least one source file or directory.');
  if (!out?.endsWith('.css') || resolve(source) === resolve(out))
    throw Error('Specify a separate --out file.css');
  if (existsSync(out) && (lstatSync(out).isSymbolicLink() || !read(out).startsWith(marker)))
    throw Error('Refusing to overwrite ' + out);
  const result = optimize(read(source), [...files].map(read).join('\n'), keep);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, result.css);
  console.log(
    out +
      ' | ' +
      result.count +
      '/' +
      result.total +
      ' utilities | ' +
      Buffer.byteLength(result.css) +
      ' bytes | gzip ' +
      gzipSync(result.css).length +
      ' bytes',
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2),
    inputs = [],
    keep = [];
  let out;
  while (args.length) {
    const arg = args.shift();
    if (arg === '--out') out = args.shift();
    else if (arg === '--keep') keep.push(...(args.shift() || '').split(','));
    else if (arg.startsWith('-')) throw Error('Unknown option: ' + arg);
    else inputs.push(arg);
  }
  generate(inputs, out, keep);
}
