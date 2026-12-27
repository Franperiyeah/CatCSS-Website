import { join } from 'node:path';
import { extraGuide } from './extra-guide.mjs';
import { suggestions } from './suggestions.mjs';
import { createHash } from 'node:crypto';
import { lesson } from './lesson.mjs';
import { generate as previewGenerate } from './optimize.mjs';
import { states, stateNames } from './states.mjs';
import { optimize } from 'catcss/scripts/optimize.mjs';
import { points, utilities, modules } from './responsive.mjs';
import {
  copyFileSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  mkdirSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { buildGuideIndex } from './docs-index.mjs';

const require = createRequire(import.meta.url);
const prettier = require('prettier');
const read = (path) => readFileSync(path, 'utf8');
const groups = JSON.parse(read('docs-src/navigation.json'));
const pages = groups.flatMap((group) => group.pages.map((page) => ({ ...page, group })));
const ids = new Set(pages.map((page) => page.key));
if (ids.size !== pages.length) throw Error('Duplicate guide key');
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const href = (key, lang) =>
  lang === 'en' ? key + '.html' : key === 'index' ? 'es.html' : key + '-es.html';

// Match class prefixes to dedicated reference pages. Fail on missing or ambiguous coverage.
const references = {
  composition: /^(container|cluster|stack|center|isolate|grid|skip-link)$/,
  grid: /^(auto-grid$|cols-|span-|row-span-|flow-|place-)/,
  margin: /^m[xybtse]?-/,
  padding: /^p[xybt]?-/,
  gap: /^gap-/,
  width: /^(max-|min-)?w-/,
  height: /^(resize-|safe-bottom$|(?:max-|min-)?h-|aspect-|object-)/,
  display: /^(inline|inline-block|block|flex|inline-flex|hidden)$/,
  flex: /^(flex-|items-|justify-|grow|shrink|basis-|self-|order-)/,
  visibility: /^(visible|invisible|sr-only)$/,
  border: /^border(-0)?$/,
  colors: /^(surface$|page$|bg-|border-[a-z]|text-(on-|default$|link$))/,
  radius: /^rounded-/,
  'font-size': /^text-(xs|sm|base|lg|[2-4]?xl)$/,
  'font-weight': /^text-(medium|semibold|bold|normal|light)$/,
  'text-align': /^text-(start|end|center)$/,
  'text-style': /^(clamp-|tabular$|text-(mono|balance|pretty|nowrap|wrap|break|truncate)|leading-)/,
  'box-shadow': /^shadow-/,
  opacity: /^opacity-/,
  motion: /^transition/,
  animation: /^animate-/,
  interaction: /^cursor-/,
  select: /^select-/,
  pointer: /^pointer-events-/,
  overflow: /^overflow-/,
  queries: /^query$/,
  print: /^(print-|avoid-break|page-before)/,
  scroll: /^(scroll-|snap-)/,
  position: /^(relative|absolute|fixed|sticky|static|inset-|top-|right-|bottom-|left-)/,
};
function utilityRules(folder) {
  const result = new Map();
  for (const file of readdirSync(folder)
    .filter((f) => f.endsWith('.css'))
    .sort()) {
    const css = read(join(folder, file)).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, name, selector, body] of css.matchAll(/\.(cat-[\w-]+)([^{}]*)\{([^{}]+)\}/g)) {
      const keys = Object.keys(references).filter((key) => references[key].test(name.slice(4)));
      if (keys.length !== 1 || !ids.has(keys[0]))
        throw Error('Check reference mapping for ' + name);
      const entries = result.get(keys[0]) || new Map();
      if (!entries.has(name)) entries.set(name, []);
      entries.get(name).push({ selector: selector.trim(), css: body.trim().replace(/\s+/g, ' ') });
      result.set(keys[0], entries);
    }
  }
  return result;
}
const related = {
  spacing: ['margin', 'padding', 'gap', 'width', 'height'],
  typography: ['font-size', 'font-weight', 'text-align', 'text-style'],
  borders: ['border', 'radius'],
  shadows: ['box-shadow'],
  motion: ['animation', 'reduced-motion'],
  overflow: ['scroll'],
  interaction: ['pointer', 'select'],
  palette: ['semantic', 'themes', 'contrast'],
  grid: ['gap', 'flex'],
  visibility: ['screen-readers'],
  keyboard: ['tabs', 'accordion'],
};
const sharedScripts = ['guide.js', 'explore.js', 'search.js'];
const link = (key, lang) =>
  '<a href="' + href(key, lang) + '">' + pages.find((p) => p.key === key)[lang] + '</a>';
function pageHtml(page, lang, classes, frameworkCSS, localBuild, names) {
  const es = lang === 'es',
    t = (en, sp) => (es ? sp : en),
    other = es ? 'en' : 'es',
    key = page.key;
  let body = read('docs-src/' + lang + '/' + key + '.html');
  const npmVersion = require('catcss/package.json').version;
  const release = localBuild
    ? t('a local CatCSS build', 'una compilación local de CatCSS')
    : '<a href="https://www.npmjs.com/package/catcss/v/' +
      npmVersion +
      '">CatCSS ' +
      npmVersion +
      '</a>';
  const notice = localBuild
    ? '<p class="cat-panel cat-p-md">' +
      t(
        'Local preview. The download uses your local CSS. The npm command installs the version configured for this website.',
        'Vista previa local. La descarga usa tu CSS local. El comando de npm instala la versión configurada para esta web.',
      ) +
      '</p>'
    : '';
  body = body
    .replace('<!-- catcss-release -->', release)
    .replaceAll('{{npmVersion}}', npmVersion)
    .replace('<!-- local-build -->', notice);

  if (key === 'feedback') {
    const block = body.match(/<!-- feedback-start -->([\s\S]*?)<!-- feedback-end -->/)[1];
    const html = block.replace(/^  /gm, '').trim() + '\n<script defer src="report.js"></script>';
    body = body
      .replace('<code id="snippet"></code>', () => '<code id="snippet">' + escape(html) + '</code>')
      .replace(
        '<code id="report-source"></code>',
        () =>
          '<code id="report-source">' + escape(read('public/docs/feedback.js').trim()) + '</code>',
      );
  }
  if (key === 'feedback' && !frameworkCSS.includes('.cat-toasts')) {
    body = body.replace(
      /<!-- feedback-start -->[\s\S]*?<!-- feedback-end -->/,
      () =>
        '<p>' +
        t(
          'Live demo requires the full CatCSS stylesheet.',
          'La demo requiere la hoja completa de CatCSS.',
        ) +
        '</p>',
    );
  }
  if (key === 'dropdowns') {
    const block = body.match(/<!-- dropdown-start -->[\s\S]*?<!-- dropdown-end -->/)[0];
    const sample = block.split('\n').slice(1, -1).join('\n').replace(/^  /gm, '');
    body = body.replace(
      '<code id="snippet"></code>',
      () => '<code id="snippet">' + escape(sample) + '</code>',
    );
    if (!frameworkCSS.includes('.cat-dropdown-panel'))
      body = body.replace(
        block,
        () =>
          '<p>' +
          t(
            'Live demo requires the full CatCSS stylesheet.',
            'La demo requiere la hoja completa de CatCSS.',
          ) +
          '</p>',
      );
  }
  if (key === 'tables') {
    const sample = body.match(/<div class="cat-table-scroll"[\s\S]*?<\/div>/)[0];
    body = body.replace(
      '<code id="snippet"></code>',
      () => '<code id="snippet">' + escape(sample.replace(/^  /gm, '')) + '</code>',
    );
    if (!frameworkCSS.includes('.cat-table-scroll')) {
      body = body.replace(
        sample,
        () =>
          '<p>' +
          t(
            'This example requires the development build of CatCSS 2.1.',
            'Este ejemplo requiere la hoja completa de CatCSS.',
          ) +
          '</p>',
      );
    }
  }
  if (key === 'forms') {
    const supported = frameworkCSS.includes('.cat-switch');
    body = body.replace(/<section id="project">[\s\S]*?<\/section>/, (section) => {
      if (!supported) return '';
      const sample = section
        .match(/<form id="project-settings">[\s\S]*?<\/form>/)[0]
        .replace(/^  /gm, '');
      const code = sample.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      return section.replace(
        '<!-- project-code -->',
        () => '<pre tabindex="0"><code>' + code + '</code></pre>',
      );
    });
  }
  if (key === 'states')
    body = body
      .replace('<!-- state-options -->', states.map((v) => '<option>' + v + '</option>').join(''))
      .replace(
        '<!-- utility-options -->',
        stateNames.map((v) => '<option>' + v + '</option>').join(''),
      );
  if (key === 'responsive')
    body = body
      .replace(
        '<!-- widths -->',
        points
          .map(
            ([prefix, width]) =>
              '<option value="' +
              prefix +
              '" data-width="' +
              width +
              '" ' +
              (prefix === 'md' ? 'selected' : '') +
              '>' +
              prefix +
              ' · ' +
              width +
              ' px</option>',
          )
          .join(''),
      )
      .replace('<!-- classes -->', names.map((n) => '<option>' + n + '</option>').join(''));
  const title = body
    .match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]
    .replace(/<[^>]*>/g, '')
    .trim();
  if (!title) throw Error('Missing h1 for ' + key);
  if (key === 'foundations')
    body = body.replace(
      '<!-- directory -->',
      groups
        .filter((g) => ['design', 'layout', 'utilities', 'movement', 'access'].includes(g.id))
        .map(
          (g) =>
            '<section id="' +
            g.id +
            '"><h2>' +
            g[lang] +
            '</h2><div class="guide-nav-list">' +
            g.pages
              .filter((p) => p.key !== key)
              .map((p) => link(p.key, lang))
              .join('') +
            '</div></section>',
        )
        .join(''),
    );
  body += extraGuide(
    key,
    lang,
    ['.cat-auto-grid', '.cat-cols-1', '.cat-btn'].every((name) => frameworkCSS.includes(name)),
  );
  const rules = classes.get(key);
  if (rules) {
    const rows = [...rules]
      .map(
        ([name, styles]) =>
          '<tr id="' +
          name +
          '"><th scope="row"><a href="#' +
          name +
          '"><code>.' +
          name +
          '</code></a></th><td>' +
          styles
            .map(
              (rule) =>
                '<code>' +
                escape(
                  (rule.selector ? '.' + name + rule.selector + ' { ' : '') +
                    rule.css +
                    (rule.selector ? ' }' : ''),
                ) +
                '</code>',
            )
            .join('<br>') +
          '</td></tr>',
      )
      .join('');
    body +=
      '<section id="classes"><h2>' +
      t('Class reference', 'Referencia de clases') +
      '</h2><table class="class-table"><thead><tr><th scope="col">' +
      t('Class', 'Clase') +
      '</th><th scope="col">CSS</th></tr></thead><tbody>' +
      rows +
      '</tbody></table></section>';
  }
  const neighbors = [
    ...(related[key] || []),
    ...Object.keys(related).filter((k) => related[k].includes(key)),
  ];
  if (neighbors.length)
    body +=
      '<section id="related"><h2>' +
      t('Related guides', 'Guías relacionadas') +
      '</h2><div class="guide-nav-list">' +
      neighbors.map((k) => link(k, lang)).join('') +
      '</div></section>';
  if (page.group.id !== 'intro' || key === 'optimize') body = lesson(key, lang, body);
  const nav = groups
    .map(
      (g) =>
        '<details data-group="' +
        g.id +
        '"' +
        (page.group === g ? ' open' : '') +
        '><summary>' +
        g[lang] +
        '</summary>' +
        g.pages
          .map(
            (p) =>
              '<a class="cat-block" ' +
              (p.key === key ? 'aria-current="page" ' : '') +
              'href="' +
              href(p.key, lang) +
              '">' +
              p[lang] +
              '</a>',
          )
          .join('') +
        '</details>',
    )
    .join('');
  const toc = [...body.matchAll(/<section id="([^"]+)">\s*<h2>(.*?)<\/h2>/gs)]
    .map(([, id, title]) => '<a href="#' + id + '">' + title + '</a>')
    .join('');
  const scripts = [
    ...sharedScripts,
    ...(body.includes('data-lab22') ? ['lab22.js'] : []),
    ...(page.scripts || []).filter((s) => s !== 'redirect.js'),
  ];
  if (body.includes('class="utility-lab"') && !scripts.includes('utilities.js'))
    scripts.push('utilities.js');
  scripts.push('reader.js', 'reading.js');
  const list = Array.from(new Set(scripts))
    .map((s) => '<script defer src="' + s + '"></script>')
    .join('');
  const home = href('index', lang),
    alternate = href(key, other);
  const crumb =
    key === 'index'
      ? ''
      : '<div class="guide-trail"><a href="' +
        home +
        '">' +
        t('Home', 'Inicio') +
        '</a> / ' +
        page.group[lang] +
        ' / ' +
        page[lang] +
        '</div>';
  const info = {
    home: lang === 'es' ? '/es/' : '/',
    lang,
    title: escape(title),
    meta:
      key === 'index' ? '<meta name="description" content="CatCSS — ' + escape(title) + '" />' : '',
    redirect: ['index', 'foundations'].includes(key) ? '<script src="redirect.js"></script>' : '',
    other,
    alternate,
    list,
    skip: t('Skip to content', 'Saltar al contenido'),
    language: t('Language', 'Idioma'),
    gallery:
      '<a class="gallery-link" href="' +
      href('templates', lang) +
      '"' +
      (key === 'templates' ? ' aria-current="page"' : '') +
      '><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/><rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></svg>' +
      t('Examples<span> with CatCSS</span>', 'Ejemplos<span> con CatCSS</span>') +
      '</a>',
    languages: es
      ? '<a lang="en" href="' + alternate + '">English</a> <b>Español</b>'
      : '<b>English</b> <a lang="es" href="' + alternate + '">Español</a>',
    documentation: t('Documentation', 'Documentación'),
    browse: t('Browse documentation', 'Índice de la guía'),
    nav,
    crumb,
    body,
    toc: toc
      ? '<aside class="guide-toc cat-sticky cat-overflow-auto"><nav aria-label="' +
        t('On this page', 'En esta página') +
        '"><strong>' +
        t('On this page', 'En esta página') +
        '</strong>' +
        toc +
        '</nav></aside>'
      : '',
  };
  return read('docs-src/layout.tpl').replace(/@@(\w+)@@/g, (_, name) => {
    if (!(name in info)) throw Error(name);
    return info[name];
  });
}
export async function buildDocs(directory = 'node_modules/catcss/dist') {
  mkdirSync('public/dist', { recursive: true });
  for (const name of readdirSync(directory))
    if (/^catcss[\w.-]*\.(css|js)$/.test(name))
      copyFileSync(directory + '/' + name, 'public/dist/' + name);
  const frameworkCSS = read(directory + '/catcss.css');
  const localBuild = directory !== 'node_modules/catcss/dist';

  // Preserve the original FW-018 preview URLs without maintaining a second dashboard.
  for (const lang of ['en', 'es']) {
    const es = lang === 'es';
    const target = '../examples/templates/dashboard' + (es ? '-es' : '') + '.html';
    const label = es ? 'Abrir Nido' : 'Open Nido';
    writeFileSync(
      'public/dist/nido-' + lang + '.html',
      '<!doctype html><html lang="' +
        lang +
        '"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="description" content="' +
        label +
        '"><meta http-equiv="refresh" content="0;url=' +
        target +
        '"><title>' +
        label +
        ' · CatCSS</title></head><body><a href="' +
        target +
        '">' +
        label +
        '</a></body></html>',
    );
  }
  const folder = join(directory, '..', 'src', 'css', 'utilities');
  const classes = utilityRules(
    existsSync(folder) ? folder : 'node_modules/catcss/src/css/utilities',
  );
  const names = !localBuild
    ? utilities.filter((n) => n.startsWith('md:')).map((n) => n.slice(3))
    : [...new Set([...frameworkCSS.matchAll(/\.md\\:(cat-[\w-]+)/g)].map((m) => m[1]))];
  const settings = JSON.parse(read('.prettierrc'));
  const outputs = new Map();
  for (const lang of ['en', 'es'])
    for (const page of pages) {
      const file = href(page.key, lang);
      const html = await prettier.format(
        pageHtml(page, lang, classes, frameworkCSS, localBuild, names),
        {
          ...settings,
          parser: 'html',
        },
      );
      outputs.set(file, html);
    }
  mkdirSync('public/docs', { recursive: true });
  for (const [file, html] of outputs) {
    const path = 'public/docs/' + file;
    if (!existsSync(path) || read(path) !== html) writeFileSync(path, html);
  }
  // Keep the full framework out of the documentation's initial payload.
  const js = read(directory + '/catcss.min.js')
    .replaceAll('\r\n', '\n')
    .trim();
  const assets = {
    license: read('node_modules/catcss/LICENSE').replaceAll('\r\n', '\n'),
    catalog: suggestions(frameworkCSS, localBuild ? null : utilities),
    css: read(directory + '/catcss.min.css').replaceAll('\r\n', '\n'),
    js,
    hash: createHash('sha256').update(js).digest('base64'),
  };
  const source =
    'const assets=' +
    JSON.stringify(assets) +
    ';\n' +
    read('scripts/editor.js') +
    '\n' +
    read('scripts/completion.js') +
    '\n' +
    read('scripts/project.js');
  const compiled = require('esbuild').transformSync(source, {
    format: 'iife',
    minify: true,
    target: 'es2020',
    charset: 'utf8',
  }).code;
  mkdirSync('public/docs/assets', { recursive: true });
  writeFileSync('public/docs/assets/editor.min.js', compiled);
  buildGuideIndex([...outputs.keys()]);
  const inputs = [...outputs.keys()]
    .map((f) => 'public/docs/' + f)
    .concat(
      readdirSync('public/docs')
        .filter((f) => f.endsWith('.js') && f !== 'search-index.js')
        .map((f) => 'public/docs/' + f),
    );
  const out = 'public/docs/styles/catcss-guide.min.css';
  const keep = points.map(([p]) => p + ':cat-flex-row');
  if (localBuild) previewGenerate(inputs, out, keep, directory + '/catcss.css');
  else {
    const result = optimize(read(directory + '/catcss.min.css'), inputs.map(read).join('\n'), keep);
    writeFileSync(out, result.css);
    console.log(utilities.length, 'utilities and variants,', modules.length, 'component modules');
  }
  console.log('Generated ' + outputs.size + ' HTML pages and the search index.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await buildDocs(
    process.argv[2] || (!process.env.VERCEL && process.env.CATCSS_PREVIEW_DIST) || undefined,
  );
