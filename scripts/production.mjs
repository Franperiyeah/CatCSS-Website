import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const site =
  process.env.CATCSS_SITE_URL?.trim().replace(/\/$/, '') ||
  (process.env.VERCEL_ENV === 'production' ? 'https://catcss.org' : undefined);
const preview = process.env.VERCEL_ENV === 'preview';
const metrics = process.env.VERCEL_ENV === 'production' && site === 'https://catcss.org';
if (metrics) {
  await build({
    stdin: { contents: readFileSync('scripts/metrics.js', 'utf8'), sourcefile: 'metrics.js' },
    plugins: [
      {
        name: 'vercel-sdk',
        setup(build) {
          build.onResolve({ filter: /^@vercel\// }, ({ path }) => ({
            path: import.meta.resolve(path),
            namespace: 'sdk',
          }));
          build.onLoad({ filter: /.*/, namespace: 'sdk' }, ({ path }) => ({
            contents: readFileSync(new URL(path), 'utf8'),
          }));
        },
      },
    ],
    outfile: 'dist/catcss-metrics.js',
    bundle: true,
    minify: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
}
const paths = [];
const clean = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const attr = (s) =>
  s
    .replace(/&(?!(?:\w+|#\d+);)/g, '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
for (const file of readdirSync('dist', { recursive: true }).sort()) {
  if (!file.endsWith('.html')) continue;
  const target = 'dist/' + file;
  let html = readFileSync(target, 'utf8');
  const path = '/' + file.replaceAll('\\', '/');
  const guide = path.startsWith('/docs/');
  const example = path.startsWith('/examples/');
  const es = html.includes('lang="es"') && /<html[^>]*lang="es"/.test(html);
  const canonical = guide || example ? path : path.replace(/index\.html$/, '');
  const tags = [];
  if (metrics && path !== '/404.html')
    tags.push('<script defer src="/catcss-metrics.js"></script>');
  if (!example && path !== '/404.html') paths.push(canonical);
  if (guide || example) {
    const title = clean(html.match(/<title>(.*?)<\/title>/s)[1]);
    const label = title.split(' · ')[0];
    if (es && /^(Grid|Flexbox|Display|Playground) · /.test(title))
      html = html.replace(
        '<title>' + title + '</title>',
        '<title>' + label + ' en CatCSS · Guía</title>',
      );
    if (!html.includes('name="description"')) {
      const excerpt = clean(html.match(/class="technical">\s*<p>(.*?)<\/p>/s)?.[1] || '');
      const fallback = example
        ? es
          ? 'Ejemplo interactivo de CatCSS.'
          : 'Interactive CatCSS example.'
        : es
          ? 'Guía de CatCSS con ejemplos de uso y referencias para crear interfaces con HTML y CSS.'
          : 'A CatCSS guide with examples and practical references for building interfaces with HTML and CSS.';
      let description = excerpt.length > 45 ? excerpt : label + ' — ' + fallback;
      if (description.length > 165)
        description = description.slice(0, 161).replace(/\s+\S*$/, '') + '…';
      tags.push('<meta name="description" content="' + attr(description) + '">');
    }
    if (site && guide) {
      tags.push('<link rel="canonical" href="' + site + path + '">');
      html = html.replace(
        /(<link rel="alternate" hreflang="(?:en|es)" href=")([^"]+)"/g,
        (_, prefix, url) => prefix + new URL(url, site + path).href + '"',
      );
      tags.push(
        '<link rel="alternate" hreflang="' + (es ? 'es' : 'en') + '" href="' + site + path + '">',
      );
    }
  }
  if ((preview || example) && !html.includes('name="robots"'))
    tags.push('<meta name="robots" content="noindex">');
  html = html.replace('</head>', tags.join('\n') + '\n</head>');
  writeFileSync(target, html);
}
const sitemap = site && !preview;
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\n' + (sitemap ? 'Sitemap: ' + site + '/sitemap.xml\n' : ''),
);
if (sitemap)
  writeFileSync(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      paths.map((path) => '<url><loc>' + attr(site + path) + '</loc></url>').join('\n') +
      '\n</urlset>\n',
  );
console.log(
  sitemap
    ? paths.length + ' URLs in sitemap'
    : preview
      ? 'Preview: noindex'
      : 'Set CATCSS_SITE_URL to generate a production sitemap.',
);
