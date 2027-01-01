import { createRequire } from 'node:module';
import { modules, utilities, points } from './responsive.mjs';
const postcss = createRequire(import.meta.url)('postcss');
const metadata = {
  accordion: ['accordion', 'Accordion', 'Acordeón', 'Toggle panels', 'Abrir paneles'],
  alert: ['alerts', 'Alert', 'Alerta', 'Dismiss', 'Cerrar'],
  badge: ['badges', 'Badge', 'Insignia'],
  breadcrumb: ['breadcrumbs', 'Breadcrumb', 'Ruta de navegación'],
  button: [
    'buttons',
    'Button',
    'Botón',
    'Block clicks on aria-disabled',
    'Bloquear clics con aria-disabled',
  ],
  card: ['cards', 'Card', 'Tarjeta'],
  form: ['forms', 'Form controls', 'Controles de formulario'],
  list: ['lists', 'List', 'Lista'],
  modal: ['modal', 'Dialog', 'Diálogo'],
  navbar: ['navbar', 'Navbar', 'Navegación', 'Mobile menu', 'Menú móvil'],
  spinner: ['spinner', 'Spinner', 'Indicador de carga'],
  tabs: ['tabs', 'Tabs', 'Pestañas', 'Switch panels', 'Cambiar paneles'],
  tooltip: ['tooltip', 'Tooltip', 'Ayuda contextual'],
  code: ['examples', 'Code', 'Código'],
  workspace: ['workspace', 'Panel and avatar', 'Panel y avatar'],
  table: ['tables', 'Table', 'Tabla'],
  dropdown: ['dropdowns', 'Dropdown', 'Desplegable', 'Open and close', 'Abrir y cerrar'],
  feedback: [
    'feedback',
    'Toast and progress',
    'Avisos y progreso',
    'Toast trigger',
    'Mostrar aviso',
  ],
  dashboard: ['dashboard', 'Dashboard', 'Panel de control'],
  controls: ['drawer', 'Drawer and native controls', 'Cajón y controles nativos'],
};
const unique = (a) => [...new Set(a)].sort();
export function inventory(css, version, local) {
  const tree = postcss.parse(css),
    tokens = {},
    parts = {},
    queries = new Set();
  let source = '';
  for (const node of tree.nodes) {
    if (node.type === 'comment' && node.text.startsWith('src/css/')) source = node.text;
    if (node.type !== 'atrule') continue;
    const id = source.match(/components\/([\w-]+)\.css/)?.[1];
    if (id && metadata[id]) {
      const p = (parts[id] ??= { classes: [], variables: [], source });
      node.walkRules((rule) => {
        p.classes.push(...[...rule.selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]));
      });
      p.variables.push(...(node.toString().match(/--cat-[\w-]+/g) || []));
    }
    if (!['cat-tokens', 'cat-themes'].includes(node.params)) continue;
    node.walkDecls(/^--/, (d) => {
      const rule = d.parent;
      if (rule.parent.type === 'atrule' && rule.parent.name === 'media') return;
      const theme = rule.selectors.includes(':root')
        ? 'light'
        : rule.selectors.some((s) => /^(:root)?\[data-cat-theme=["']?dark["']?\]$/.test(s))
          ? 'dark'
          : null;
      if (theme)
        (tokens[d.prop] ??= { group: source.split('/').pop().replace('.css', '') })[theme] =
          d.value;
    });
  }
  tree.walkAtRules('container', (a) => queries.add(a.params));
  const components = modules.flatMap((id) => {
    const p = parts[id];
    if (!p) {
      if (local) return [];
      throw Error('Missing component ' + id);
    }
    const [guide, en, es, jsEn, jsEs] = metadata[id];
    return [
      {
        id,
        guide,
        en,
        es,
        jsEn,
        jsEs,
        source: p.source,
        classes: unique(p.classes),
        variables: unique(p.variables),
      },
    ];
  });
  return {
    schema: 1,
    version: local ? 'local' : version,
    components,
    tokens,
    breakpoints: points,
    containers: [...queries],
    utilities: local
      ? unique(
          [...css.matchAll(/\.((?:[\w-]+\\:)?cat-[\w-]+)/g)]
            .map((m) => m[1].replace('\\', ''))
            .filter((n) => !components.some((c) => c.classes.includes(n))),
        )
      : utilities,
  };
}
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (s) => '<code>' + esc(s) + '</code>';
const section = (id, title, body) =>
  '<section id="' + id + '"><h2>' + title + '</h2>' + body + '</section>';
const table = (heads, rows) =>
  '<div class="inventory-scroll" role="region" aria-label="' +
  heads.join(' / ') +
  '" tabindex="0"><table class="class-table"><thead><tr>' +
  heads.map((h) => '<th scope="col">' + h + '</th>').join('') +
  '</tr></thead><tbody>' +
  rows
    .map(
      ([id, ...cells]) =>
        '<tr' +
        (id ? ' id="' + id + '"' : '') +
        '>' +
        cells
          .map((v, i) => (i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>'))
          .join('') +
        '</tr>',
    )
    .join('') +
  '</tbody></table></div>';
export function enrich(key, lang, data) {
  const es = lang === 'es',
    t = (a, b) => (es ? b : a),
    url = (k) => k + (es ? '-es' : '') + '.html',
    link = (k, l) => '<a href="' + url(k) + '">' + l + '</a>';
  const sample = (html) =>
    '<div class="inventory-preview cat-panel cat-p-4">' +
    html +
    '</div><pre data-file="index.html">' +
    code(html) +
    '</pre>';
  const { components, tokens, version } = data;
  const tokenLink = (n) =>
    '<a href="' + url('tokens') + '#token-' + n.slice(2) + '">' + code(n) + '</a>';
  const source = (c) =>
    version === 'local'
      ? code(c.source)
      : '<a href="https://unpkg.com/catcss@' +
        version +
        '/' +
        c.source +
        '">' +
        code(c.source) +
        '</a>';
  if (key === 'tokens') {
    const groups = unique(Object.values(tokens).map((o) => o.group));
    return (
      section(
        'override',
        t('Change one panel', 'Modifica un solo panel'),
        '<p>' +
          t(
            'Set a custom property on the smallest useful ancestor. Change 24px in Studio. The other panel keeps its default. For a brand color, test its text color in both themes.',
            'Define la variable en el elemento más cercano que la necesite. Cambia 24px en Studio. El otro panel conserva su valor. Si cambias un color de marca, comprueba el texto en ambos temas.',
          ) +
          '</p>' +
          sample(
            '<div class="cat-stack">\n  <div class="cat-panel cat-p-4">' +
              t('Default', 'Original') +
              '</div>\n  <div class="cat-panel cat-p-4" style="--cat-panel-radius:24px">' +
              t('Custom', 'Personalizado') +
              '</div>\n</div>',
          ) +
          '<p>' +
          link('themes', t('Scoped themes', 'Temas locales')) +
          ' · ' +
          link('palette', t('Palette', 'Paleta')) +
          '</p>',
      ) +
      section(
        'widths',
        t('Viewport and container widths', 'Anchos de pantalla y contenedor'),
        '<p>' +
          t(
            'Changing a custom property does not rewrite compiled media queries.',
            'Cambiar una variable no modifica las consultas de medios ya compiladas.',
          ) +
          '</p><p>' +
          data.breakpoints.map(([k, n]) => code(k + ' ≥ ' + n + 'px')).join(' · ') +
          '</p><p>' +
          data.containers.map(code).join(' · ') +
          '</p>' +
          link('queries', t('Try container queries', 'Probar consultas de contenedor')),
      ) +
      groups
        .map((g) =>
          section(
            'scale-' + g,
            g === 'legacy'
              ? t('Legacy aliases', 'Alias anteriores')
              : {
                  colors: t('Colors', 'Colores'),
                  typography: t('Typography', 'Tipografía'),
                  spacing: t('Spacing', 'Espaciado'),
                  sizing: t('Sizing', 'Tamaños'),
                  borders: t('Borders and radii', 'Bordes y radios'),
                  shadows: t('Shadows', 'Sombras'),
                  transitions: t('Transitions', 'Transiciones'),
                  breakpoints: t('Breakpoints', 'Puntos de ruptura'),
                  variables: t('Theme values', 'Valores del tema'),
                }[g] || g,
            table(
              [
                t('Property', 'Variable'),
                t('Default', 'Base'),
                t('Dark override', 'Cambio en oscuro'),
              ],
              Object.entries(tokens)
                .filter(([, v]) => v.group === g)
                .map(([name, v]) => [
                  'token-' + name.slice(2),
                  code(name),
                  code(v.light || '—'),
                  code(v.dark || '—'),
                ]),
            ),
          ),
        )
        .join('')
    );
  }
  if (key === 'inventory')
    return (
      section(
        'modules',
        t(
          'Which interactions need CatCSS JavaScript?',
          '¿Qué interacciones necesitan JavaScript de CatCSS?',
        ),
        '<p>CatCSS ' +
          version +
          ' · ' +
          components.length +
          t(' CSS modules', ' módulos CSS') +
          ' · ' +
          data.utilities.length +
          t(' utility names including variants.', ' nombres de utilidades con variantes.') +
          ' <a href="catalog.json">JSON</a> · <a href="' +
          (es ? '/es/' : '/') +
          'reference/">' +
          t('Find a class', 'Buscar una clase') +
          '</a></p><p>' +
          t(
            'The last column describes what the optional CatCSS script handles. A dash means you rely on HTML, CSS or application logic.',
            'La última columna indica lo que hace el script opcional de CatCSS. Un guion indica que intervienen HTML, CSS o la lógica de tu aplicación.',
          ) +
          '</p>' +
          table(
            [t('Module', 'Módulo'), t('Selectors: classes', 'Clases en selectores'), 'JavaScript'],
            components.map((c) => [
              'module-' + c.id,
              c.id === 'code' ? source(c) : link(c.guide, c[lang]),
              c.classes.map(code).join(' '),
              c[es ? 'jsEs' : 'jsEn'] || '—',
            ]),
          ) +
          '<p>' +
          ['chip', 'steps', 'disclosure', 'popover'].map((k) => link(k, k)).join(' · ') +
          '</p>',
      ) +
      section(
        'init',
        t('After inserting HTML', 'Tras insertar HTML'),
        '<p>' +
          t(
            'Load the bundle once. It initializes accordions, tabs and navigation when the document is ready. After adding markup, pass its parent to init. Alerts, dropdowns and toast triggers use delegated events.',
            'Carga el archivo una vez. Al preparar el documento se inicializan acordeones, pestañas y navegación. Tras insertar HTML, pasa el padre a init. Alertas, desplegables y avisos usan eventos delegados.',
          ) +
          '</p><pre data-file="app.js">' +
          code('window.CatCSS.init(document.querySelector("main"));') +
          '</pre>' +
          link('recipes', t('Build a page', 'Construye una página')),
      )
    );
  if (key === 'recipes') {
    const form =
      '<form method="dialog" class="cat-stack" onsubmit="event.preventDefault(); this.querySelector(\'output\').textContent=\'' +
      t('Valid demo. Nothing sent.', 'Demo válida. No se envió nada.') +
      '\'">\n  <label>Email <input class="cat-control" type="email" name="email" autocomplete="email" required></label>\n  <label>' +
      t('Message', 'Mensaje') +
      ' <textarea class="cat-control" name="message" minlength="10" required></textarea></label>\n  <button class="cat-btn cat-btn-primary">' +
      t('Check message', 'Validar mensaje') +
      '</button>\n  <output></output>\n</form>';
    return (
      section(
        'contact',
        t('Contact form', 'Formulario de contacto'),
        '<p>' +
          t(
            'Try an invalid email and a message shorter than ten characters. The browser checks the fields. Studio omits inline scripts, so the confirmation appears only on this page. This demo sends nothing. Validate again on your server before saving.',
            'Prueba un correo incorrecto y un mensaje de menos de diez caracteres. El navegador comprueba los campos. Studio omite los scripts en línea, por lo que la confirmación solo aparece en esta página. La demo no envía datos. Valida de nuevo en el servidor antes de guardar.',
          ) +
          '</p>' +
          sample(form) +
          link('forms', t('Validation guide', 'Guía de validación')),
      ) +
      section(
        'sprint',
        t('Sprint dashboard', 'Panel del sprint'),
        '<p>' +
          t(
            'Shrink the preview in Studio. The cards wrap and each progress bar keeps its own accessible name.',
            'Estrecha la vista en Studio. Las tarjetas se redistribuyen y cada barra conserva su nombre accesible.',
          ) +
          '</p>' +
          sample(
            '<div class="cat-stack">\n  <strong>Nido / Sprint 04</strong>\n  <div class="cat-auto-grid cat-gap-4">\n' +
              [t('Design', 'Diseño'), t('Testing', 'Pruebas')]
                .map(
                  (s, i) =>
                    '    <article class="cat-panel cat-p-4 cat-stack">\n      <strong>' +
                    s +
                    ' · ' +
                    (i ? 3 : 8) +
                    '/10</strong>\n      <progress class="cat-w-full" aria-label="' +
                    s +
                    '" max="10" value="' +
                    (i ? 3 : 8) +
                    '"></progress>\n    </article>',
                )
                .join('\n') +
              '\n  </div>\n</div>',
          ) +
          link('dashboard', t('Dashboard guide', 'Guía de paneles')),
      ) +
      section(
        'empty-projects',
        t('Empty project list', 'Lista de proyectos vacía'),
        '<p>' +
          t(
            'Show this only after a successful request with zero results. A failed request needs a retry action. Connect the link to your support form.',
            'Muestra este estado tras una consulta correcta sin resultados. Si falla la consulta, ofrece un reintento. Enlaza con tu formulario de soporte.',
          ) +
          '</p>' +
          sample(
            '<div class="cat-empty">\n  <strong>' +
              t('No projects yet', 'Todavía no hay proyectos') +
              '</strong>\n  <p>' +
              t(
                'Create a workspace to invite your team.',
                'Crea un espacio para invitar a tu equipo.',
              ) +
              '</p>\n  <a href="#contact">' +
              t('Contact the team', 'Contacta con el equipo') +
              '</a>\n</div>',
          ) +
          link('feedback', t('Feedback states', 'Estados de respuesta')),
      )
    );
  }
  const selected = components.filter(
    (c) =>
      (c.guide === key && c.id !== 'code') ||
      (key === 'cards' && c.id === 'workspace') ||
      (['chip', 'disclosure', 'steps', 'popover'].includes(key) && c.id === 'controls'),
  );
  if (!selected.length) return '';
  const cases = {
    buttons: [
      t('Native states', 'Estados nativos'),
      t(
        'Tab to the first button and press Space. Disabled controls leave the tab order. Busy communicates work but does not prevent a second click. Disable during submission and restore the label on completion.',
        'Llega al primer botón con Tab y pulsa Espacio. Los desactivados salen del orden de tabulación. El estado ocupado comunica actividad pero permite otro clic. Desactiva durante el envío y recupera la etiqueta al terminar.',
      ),
      '<div class="cat-cluster">\n  <button type="button" class="cat-btn cat-btn-primary">' +
        t('Save', 'Guardar') +
        '</button>\n  <button type="button" class="cat-btn cat-btn-secondary" disabled>' +
        t('Unavailable', 'No disponible') +
        '</button>\n  <button type="button" class="cat-btn" aria-busy="true" disabled>' +
        t('Saving…', 'Guardando…') +
        '</button>\n</div>',
    ],
    forms: [
      t('Edit a profile', 'Editar un perfil'),
      t(
        'Use a select for one value and a checkbox for independent choices. Keep labels visible. Focus the email field and check that its error is announced. Remove aria-invalid when corrected. This example freezes the error state.',
        'Usa un selector para un valor y casillas para opciones independientes. Mantén visibles las etiquetas. Enfoca el correo y comprueba que se anuncia el error. Retira aria-invalid al corregirlo. Este ejemplo deja fijo el error.',
      ),
      '<div class="cat-stack">\n  <label>Email <input type="email" class="cat-control" value="ana@" aria-invalid="true" aria-describedby="profile-error"></label>\n  <span id="profile-error" class="cat-form-error">' +
        t('Add a domain after @.', 'Añade el dominio después de @.') +
        '</span>\n  <label>' +
        t('Language', 'Idioma') +
        ' <select class="cat-control"><option>English</option><option>Español</option></select></label>\n  <label class="cat-choice"><input type="checkbox"> ' +
        t('Email reports', 'Informes por correo') +
        '</label>\n  <label class="cat-choice"><input type="checkbox" class="cat-switch" role="switch"> ' +
        t('Notifications', 'Notificaciones') +
        '</label>\n  <label>Bio <textarea class="cat-control"></textarea></label>\n</div>',
    ],
    cards: [
      t('Card or panel?', '¿Tarjeta o panel?'),
      t(
        'Use a card for an independent item with a title and body. A panel groups controls without prescribing a structure. Keep navigation on an explicit link and avoid nesting buttons inside it.',
        'Usa una tarjeta para contenido autónomo con título y cuerpo. Un panel agrupa controles sin imponer una estructura. Usa un enlace explícito para navegar y evita anidar botones en él.',
      ),
      '<div class="cat-auto-grid cat-gap-4">\n  <article class="cat-card">\n    <h3 class="cat-card-header">Nido</h3>\n    <p class="cat-card-body">Sprint 04</p>\n  </article>\n  <div class="cat-panel cat-p-4">\n    <label>' +
        t('Filter tasks', 'Filtrar tareas') +
        ' <input class="cat-control" type="search"></label>\n  </div>\n</div>',
    ],
  };
  const example = cases[key];
  return (
    (example
      ? section('field-example', example[0], '<p>' + example[1] + '</p>' + sample(example[2]))
      : '') +
    section(
      'module-api',
      t('CSS modules and variables', 'Módulos CSS y variables'),
      '<p>' +
        t(
          'Class names in selectors include aliases and helper states. Local variables without a link use the fallback or declaration in the module.',
          'Las clases de los selectores incluyen alias y estados auxiliares. Las variables locales sin enlace usan el valor de reserva o la declaración del módulo.',
        ) +
        '</p>' +
        selected
          .map(
            (c) =>
              '<h3>' +
              c[lang] +
              '</h3><p>' +
              source(c) +
              '</p><p>' +
              c.classes.map((n) => code('.' + n)).join(' ') +
              '</p><p>' +
              c.variables.map((n) => (tokens[n] ? tokenLink(n) : code(n))).join(' ') +
              '</p>',
          )
          .join('') +
        '<p>' +
        link('inventory', t('JavaScript requirements', 'Requisitos de JavaScript')) +
        ' · ' +
        link('recipes', t('Recipes', 'Recetas')) +
        '</p>',
    )
  );
}
