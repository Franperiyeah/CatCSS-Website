import { states, stateNames } from './states.mjs';
import { points, names, utilities } from './responsive.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const read = (file) => readFileSync(file, 'utf8');
const text = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
const componentFiles = {
  workspace: 'workspace',
  buttons: 'button',
  cards: 'card',
  forms: 'form',
  alerts: 'alert',
  badges: 'badge',
  lists: 'list',
  navbar: 'navbar',
  breadcrumbs: 'breadcrumb',
  accordion: 'accordion',
  tabs: 'tabs',
  modal: 'modal',
  tooltip: 'tooltip',
  spinner: 'spinner',
};
const concepts = {
  index: 'home inicio introduction introducción',
  start: 'install instalación instalar javascript descarga download npm',
  choose: 'why por qué comparación elegir',
  examples: 'playground ejemplos components componentes',
  brand: 'logo svg marca identidad branding',
  accordion: 'faq preguntas frecuentes desplegable',
  tabs: 'tabs pestañas teclado keyboard',
  modal: 'dialog ventana diálogo',
  navbar: 'menu menú navegación mobile móvil',
  dropdowns:
    'dropdown desplegable account cuenta menú menu cat-dropdown cat-dropdown-panel cat-dropdown-end cat-dropdown-up cat-dropdown-group',
  feedback:
    'toast aviso notificación notification loading carga progreso progress cat-toasts cat-toast cat-skeleton cat-skeleton-short cat-progress-lg cat-empty aria-busy',
  dashboard:
    'nido dashboard panel estadísticas métricas paginación sidebar cat-dashboard cat-sidebar cat-stat cat-stats cat-stat-value cat-pagination cat-toolbar cat-trend cat-status cat-positive cat-attention cat-presence cat-timeline cat-page-header',
  tables:
    'tabla table responsive cat-table cat-table-scroll cat-table-compact cat-table-striped cat-table-number cat-table-hover',
  forms: 'validación validation email correo error input',
  spinner: 'loading carga espera',
  tooltip: 'ayuda emergente pistas',
  badges: 'etiqueta estado status',
  breadcrumbs: 'ruta navegación',
};
function classNames(path) {
  return [
    ...new Set(
      [...read('node_modules/catcss/src/css/' + path + '.css').matchAll(/\.([a-z][\w-]*)/gi)].map(
        (m) => m[1],
      ),
    ),
  ];
}
const sections = {
  shadows: ['tokens/shadows', 'utilities/shadows'],
  motion: ['tokens/transitions', 'utilities/motion'],
  opacity: ['utilities/opacity'],
  position: ['utilities/position'],
  overflow: ['utilities/overflow'],
  interaction: ['utilities/interaction'],
  palette: ['tokens/colors'],
  semantic: ['themes/variables'],
  typography: ['tokens/typography', 'utilities/text'],
  spacing: ['tokens/spacing', 'tokens/sizing', 'utilities/sizing', 'utilities/spacing'],
  borders: ['tokens/borders', 'utilities/borders'],
};
export function buildGuideIndex(files) {
  const categories = new Map();
  for (const group of JSON.parse(read('docs-src/navigation.json')))
    for (const page of group.pages) categories.set(page.key, group.id);
  const index = { en: [], es: [] };
  for (const file of files.sort()) {
    const html = read('public/docs/' + file);
    const lang = html.match(/<html lang="(en|es)"/)?.[1];
    if (!lang) continue;
    const id = file.replace(/(-es)?\.html$/, '').replace(/^es$/, 'index');
    const title = text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
    const classes = componentFiles[id] ? classNames('components/' + componentFiles[id]) : [];

    const tags = [id, concepts[id], ...classes];
    if (id === 'tokens')
      for (const [, name] of html.matchAll(/<tr id="token-([\w-]+)"/g))
        index[lang].push([file + '#token-' + name, '--' + name, 'design token variable ' + name]);
    if (id === 'inventory')
      for (const c of JSON.parse(read('public/docs/catalog.json')).components)
        index[lang].push([file + '#module-' + c.id, c[lang] + ' · CSS', c.classes.join(' ')]);

    if (id === 'queries')
      tags.push('container queries contenedor', ...utilities.filter((n) => n.startsWith('cq-')));
    if (id === 'grid') tags.push(...classNames('layout/grid'));
    for (const path of (sections[id] || []).filter((p) => !p.startsWith('utilities/'))) {
      tags.push(
        ...new Set(
          read('node_modules/catcss/src/css/' + path + '.css').match(/--cat-[\w-]+/g) || [],
        ),
      );
    }
    if (id === 'states')
      tags.push(
        'interaction estados interactivos',
        ...states.flatMap((p) => stateNames.map((n) => p + ':' + n)),
      );
    if (id === 'responsive')
      tags.push(
        'breakpoints mobile-first adaptativo',
        ...points.flatMap(([p]) => names.map((n) => p + ':' + n)),
      );
    index[lang].push([file, title, tags.filter(Boolean).join(' ')]);
    for (const [, name] of html.matchAll(/<tr id="(cat-[\w-]+)"/g)) {
      index[lang].push([file + '#' + name, title + ' · .' + name, name]);
    }
    for (const [, hash, body] of html.matchAll(/<section id="([^"]+)">([\s\S]*?)<\/section>/g)) {
      const heading = body.match(/<h2>([\s\S]*?)<\/h2>/)?.[1];
      if (!heading) continue;
      const tags = [hash, ...[...body.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))];
      index[lang].push([file + '#' + hash, title + ' · ' + text(heading), tags.join(' ')]);
    }

    if (id === 'examples') {
      for (const [, href, label, caption] of html.matchAll(
        /href="(\.\.\/examples\/playground\/[^"]+#([^"]+))">([^<]+)<\/a>/g,
      )) {
        const tags = [];
        index[lang].push([href, 'Playground · ' + text(caption), [label, ...tags].join(' ')]);
      }
    }
  }
  for (const lang of ['en', 'es']) {
    for (const entry of index[lang]) {
      const key = entry[0]
        .split('#')[0]
        .replace(/(-es)?\.html$/, '')
        .replace(/^es$/, 'index');
      entry.push(
        entry[0].includes('/playground/') ? 'playground' : categories.get(key) || 'resources',
      );
    }
    const es = lang === 'es';
    for (const [key, en, sp] of [
      ['landing', 'Landing page', 'Página de inicio'],
      ['dashboard', 'Dashboard', 'Panel de control'],
      ['pricing', 'Pricing', 'Planes y precios'],
      ['login', 'Sign in', 'Iniciar sesión'],
      ['settings', 'Settings', 'Configuración'],
    ]) {
      const href = '../examples/templates/' + key + (es ? '-es' : '') + '.html';
      read('public/docs/' + href);
      index[lang].push([
        href,
        'Nido · ' + (es ? sp : en),
        [key, en, sp, 'template plantilla nido'].join(' '),
        'templates',
      ]);
    }
  }
  writeFileSync(
    'public/docs/search-index.js',
    '// Generated by scripts/docs-index.mjs during npm run build.\n// prettier-ignore\nwindow.catDocsIndex = ' +
      JSON.stringify(index) +
      ';\n',
  );
}
