// Static labels and internal paths only. Shared by Astro and the standalone HTML guide builder.
function directory(lang, guide) {
  const es = lang === 'es';
  const t = (en, sp) => (es ? sp : en);
  const root = es ? '/es/' : '/';
  const doc = (key) =>
    (guide ? '' : '/docs/') + (key === 'index' ? t('index', 'es') : key + t('', '-es')) + '.html';
  const repo = 'https://github.com/Franperiyeah/CatCSS-Open-source';
  const about = (key, en, sp) => [t(en, sp), root + 'about/' + key + '/'];
  const start = [t('Getting started', 'Primeros pasos'), doc('start')];
  const why = [t('Why CatCSS?', '¿Por qué CatCSS?'), root + 'why/'];
  const ecosystem = [
    [t('Components', 'Componentes'), doc('examples'), guide ? 'guide-components' : ''],
    [t('Examples', 'Ejemplos'), doc('templates'), 'gallery-link'],
    [
      t('Built with CatCSS', 'Hecho con CatCSS'),
      root + 'built-with/',
      guide ? 'guide-built' : 'built-link',
    ],
    ['Playground', (guide ? '../' : '/') + 'examples/playground/' + t('index', 'es') + '.html'],
    ['Blog', root + 'blog/'],
  ];
  const project = [
    about('faq', 'FAQ', 'Preguntas frecuentes'),
    why,
    about('team', 'Team', 'Equipo'),
    about('releases', 'Releases', 'Versiones'),
    about('community', 'Community guide', 'Guía de la comunidad'),
    about('conduct', 'Code of conduct', 'Código de conducta'),
    about('privacy', 'Privacy', 'Privacidad'),
  ];
  const help = [
    start,
    [t('Report a framework issue', 'Informar de un fallo en CatCSS'), repo + '/issues'],
    [
      t('Report a website issue', 'Informar de un fallo en la web'),
      'https://github.com/Franperiyeah/CatCSS-Website/issues',
    ],
  ];
  const learn = [
    [t('Learn CatCSS', 'Aprende CatCSS'), root + 'learn/'],
    [t('Class reference', 'Referencia de clases'), root + 'reference/'],
    [t('Glossary', 'Glosario'), root + 'glossary/'],
    [t('Advanced guides', 'Guías avanzadas'), root + 'advanced/'],
  ];
  const integrations = [t('Integrations', 'Integraciones'), root + 'integrations/'];
  const support = [t('Support CatCSS', 'Apoya CatCSS'), root + 'support/'];
  ecosystem.push(integrations);
  help.unshift(support);
  const menus = [
    ['ecosystem', t('Ecosystem', 'Ecosistema'), ecosystem],
    ['learn', t('Learn', 'Aprender'), learn],
    ['about', t('About', 'Acerca de'), project],
    ['help', t('Support', 'Ayuda'), help],
  ];
  const columns = [
    [
      t('Learn', 'Aprender'),
      [
        ...learn,
        why,
        start,
        [t('Documentation', 'Documentación'), doc('index')],
        [t('Optimize CSS', 'Optimizar CSS'), doc('optimize')],
      ],
    ],
    [
      t('Build', 'Crear'),
      [['CatCSS Studio', root + '?studio'], ...ecosystem.slice(0, 2), ecosystem[3], integrations],
    ],
    [t('Community', 'Comunidad'), [support, ecosystem[2], ecosystem[4], project[2], project[4]]],
    [
      t('Project', 'Proyecto'),
      [project[3], project[0], ['GitHub', repo], ['npm', 'https://www.npmjs.com/package/catcss']],
    ],
  ];
  return { menus, columns, root, repo, project };
}
function anchor([label, href, cls], current) {
  return (
    '<a href="' +
    href +
    '"' +
    (cls ? ' class="' + cls + '"' : '') +
    (current === href ? ' aria-current="page"' : '') +
    '>' +
    label +
    '</a>'
  );
}
export function navigation(lang, current, guide = false) {
  return directory(lang, guide)
    .menus.map(
      ([id, label, items]) =>
        '<details class="site-group" data-section="' +
        id +
        '"><summary>' +
        label +
        '</summary><div class="site-list">' +
        items.map((item) => anchor(item, current)).join('') +
        '</div></details>',
    )
    .join('');
}
export function footer(lang, guide = false) {
  const { columns, root, project, repo } = directory(lang, guide);
  return (
    '<footer class="global-foot"><div class="foot-inner"><div class="foot-groups">' +
    columns
      .map(
        ([title, items]) =>
          '<div><strong>' +
          title +
          '</strong>' +
          items.map(([label, href]) => anchor([label, href])).join('') +
          '</div>',
      )
      .join('') +
    '</div><div class="foot-base"><a class="foot-name" href="' +
    root +
    '">CatCSS</a><a href="' +
    repo +
    '/blob/main/LICENSE">' +
    (lang === 'es' ? 'Licencia MIT' : 'MIT License') +
    '</a>' +
    anchor(project[5]) +
    anchor(project[6]) +
    '</div></div></footer>'
  );
}
