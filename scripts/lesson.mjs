import { readFileSync } from 'node:fs';
const lessons = JSON.parse(readFileSync('docs-src/lessons.json', 'utf8'));
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function lesson(key, lang, body) {
  const es = lang === 'es',
    t = (en, sp) => (es ? sp : en);
  const { sample, labels } = lessons[key];
  const title = labels?.[es ? 0 : 1] || t('My first example', 'Mi primer ejemplo');
  const button = (text, extra = '') =>
    '<button type="button" class="btn btn-primary ' + extra + '">' + text + '</button>';
  const pair = button(t('Save', 'Guardar')) + '\n  ' + button(t('Cancel', 'Cancelar'));
  const items = {
    card:
      '<article class="card">\n  <h2 class="card-header">' +
      t('Notebook', 'Cuaderno') +
      '</h2>\n  <p class="card-body">12 €</p>\n</article>',
    button: button(t('Save', 'Guardar')),
    logo: '<img src="./branding/logos/catcss.svg" alt="CatCSS" width="160">',
    cluster: '<div class="cat-cluster">\n  ' + pair + '\n</div>',
    flex: '<div class="cat-flex cat-flex-row cat-gap-sm">\n  ' + pair + '\n</div>',
    row:
      '<div class="cat-flex cat-flex-column md:cat-flex-row cat-gap-md">\n  ' + pair + '\n</div>',
    grid: '<div class="grid cat-gap-sm">\n  <div class="grid-col-4 cat-border">A</div>\n  <div class="grid-col-8 cat-border">B</div>\n</div>',
    height:
      '<div style="height: 12rem" class="cat-border">\n  <div class="cat-h-full cat-bg-info cat-text-on-info">' +
      title +
      '</div>\n</div>',
    position:
      '<div class="cat-relative cat-border cat-p-xl">\n  <span class="cat-absolute cat-top-0 cat-right-0">01</span>\n</div>',
    overflow:
      '<div tabindex="0" class="cat-overflow-x-auto cat-scroll-auto" style="max-width: 10rem">\n  <div style="white-space: nowrap">01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16</div>\n</div>',
    palette: '<p style="background:var(--cat-teal-700);color:white">' + title + '</p>',
    states: button(
      t('Try me', 'Pruébame'),
      'cat-transition hover:cat-bg-primary-hover hover:cat-shadow-lg',
    ),
    pointer:
      '<div class="cat-relative cat-w-fit">\n  <a href="#end">' +
      t('Go to end', 'Ir al final') +
      '</a>\n  <span aria-hidden="true" class="cat-absolute cat-top-0 cat-right-0 cat-pointer-events-none">↗</span>\n</div>\n<p id="end">' +
      t('End', 'Final') +
      '</p>',
    visibility: '<p>1</p>\n<p class="cat-invisible">2</p>\n<p>3</p>',
    sr:
      '<button type="button"><span aria-hidden="true">×</span><span class="cat-sr-only">' +
      t('Close', 'Cerrar') +
      '</span></button>',
  };
  let fragment = sample
    ? escape(
        sample.startsWith('@')
          ? items[sample.slice(1)] || ''
          : '<div class="' + sample + '">' + title + '</div>',
      )
    : body.match(/<code id="snippet">([\s\S]*?)<\/code>/)?.[1];
  const cli = key === 'optimize';
  if (!fragment && !cli) throw Error('Missing example ' + key);
  const name = cli ? t('Terminal', 'Terminal') : 'demo.html';
  const code = cli
    ? 'npm install --save-exact catcss@2.2.0\nnpx catcss init\nnpx catcss build demo.html --out dist/site.min.css'
    : escape(
        '<!doctype html>\n<html lang="' +
          lang +
          '" data-cat-theme="light">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>CatCSS</title>\n  <link rel="stylesheet" href="./dist/catcss.min.css">\n  <script defer src="./dist/catcss.min.js"></script>\n</head>\n<body class="cat-p-lg">\n  ',
      ) +
      fragment.replaceAll('\n', '\n  ') +
      escape('\n</body>\n</html>');
  const lesson =
    '<div class="guided cat-p-md cat-rounded-md" hidden><h2>' +
    t('Try it yourself', 'Hazlo tú mismo') +
    '</h2><ol><li>' +
    (cli
      ? t(
          'Create demo.html in an empty project with a cat-p-4 heading. Open a terminal there with Node 22.14+ installed.',
          'Crea demo.html en un proyecto vacío con un título de clase cat-p-4. Abre allí una terminal con Node 22.14 o superior.',
        )
      : t(
          'Open the CatCSS folder in VS Code. Create <code>demo.html</code> next to the <code>dist</code> folder, outside it.',
          'Abre la carpeta de CatCSS en VS Code. Crea <code>demo.html</code> al lado de la carpeta <code>dist</code>, fuera de ella.',
        )) +
    '</li><li>' +
    (cli
      ? t('Run the commands below one at a time.', 'Ejecuta los comandos de abajo uno a uno.')
      : t(
          'Copy the entire example below, paste it into that file, save and open it in your browser.',
          'Copia el ejemplo completo de abajo, pégalo en ese archivo, guarda y ábrelo en el navegador.',
        )) +
    '</li><li>' +
    lessons[key][lang] +
    '</li></ol><pre tabindex="0" data-file="' +
    name +
    '"><code>' +
    code +
    '</code></pre><p>' +
    (cli
      ? t('Look for dist/site.min.css.', 'Busca dist/site.min.css.')
      : t(
          'Save and refresh after every edit. If styles are missing, check for dist/catcss.min.css.',
          'Guarda y recarga después de cada cambio. Si faltan los estilos, comprueba que existe dist/catcss.min.css.',
        )) +
    '</p></div>';
  const controls =
    '<div hidden class="reading cat-cluster" role="group" aria-label="' +
    t('Reading mode', 'Modo de lectura') +
    '"><button type="button" data-level="technical" aria-pressed="true">' +
    t('Technical', 'Técnico') +
    '</button><button type="button" data-level="guided" aria-pressed="false">' +
    t('Step by step', 'Paso a paso') +
    '</button></div>';
  return body.replace(
    /<\/h1>(\s*<p>[\s\S]*?<\/p>)?/,
    (_, intro) =>
      '</h1>' + controls + lesson + (intro ? '<div class="technical">' + intro + '</div>' : ''),
  );
}
