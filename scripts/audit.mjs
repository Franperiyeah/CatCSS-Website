import { chromium } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const files = new Set(
  readdirSync('dist', { recursive: true })
    .map((s) => s.replaceAll('\\', '/'))
    .filter((p) => statSync('dist/' + p).isFile()),
);
const pages = [...files].filter((p) => p.endsWith('.html'));
const browser = await chromium.launch({
  channel: process.platform === 'win32' ? 'msedge' : undefined,
});
const info = new Map(),
  errors = new Set(),
  titles = new Map();
let refs = 0,
  missing = 0;
try {
  const page = await browser.newPage();
  await page.route('**/*', (route) => route.abort());
  for (const path of pages) {
    const data = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const ids = [...doc.querySelectorAll('[id]')].map((e) => e.id);
        return {
          ids,
          title: doc.title,
          description: doc.querySelector('meta[name=description]')?.content,
          lang: doc.documentElement.lang,
          links: [
            ...doc.querySelectorAll('a[href],link[href],img[src],script[src],source[srcset]'),
          ].map(
            (el) =>
              el.getAttribute('href') || el.getAttribute('src') || el.getAttribute('srcset') || '',
          ),
        };
      },
      readFileSync('dist/' + path, 'utf8'),
    );
    info.set(path, data);
    if (new Set(data.ids).size !== data.ids.length)
      errors.add(
        path + ' duplicate IDs: ' + data.ids.filter((id, i) => data.ids.indexOf(id) !== i),
      );
    if (!data.title || !data.lang) errors.add(path + ' missing title or language');
    if (!data.description) {
      missing++;
      errors.add(path + ' missing description');
    }
    if (titles.has(data.title))
      errors.add('Repeated title: ' + path + ' ' + titles.get(data.title));
    titles.set(data.title, path);
  }
} finally {
  await browser.close();
}
const origin = process.env.CATCSS_SITE_URL || 'https://audit.invalid';
for (const [path, data] of info) {
  for (const link of data.links) {
    const url = new URL(link, new URL('/' + path, origin));
    if (url.origin !== new URL(origin).origin) continue;
    refs++;
    let file = decodeURIComponent(url.pathname.slice(1));
    if (!file || file.endsWith('/')) file += 'index.html';
    if (!files.has(file)) errors.add(path + ' -> ' + link);
    else if (
      url.hash &&
      info.has(file) &&
      !file.startsWith('examples/playground/') &&
      !info.get(file).ids.includes(decodeURIComponent(url.hash.slice(1)))
    )
      errors.add(path + ' -> ' + link);
  }
}
console.log({ pages: pages.length, refs, missingDescriptions: missing, errors: errors.size });
for (const p of [
  'index.html',
  'docs/search-index.js',
  'docs/assets/editor.min.js',
  'dist/catcss.min.css',
]) {
  const bytes = readFileSync('dist/' + p);
  console.log(p, bytes.length, 'bytes, gzip', gzipSync(bytes).length);
}
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
}
