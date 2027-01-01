(() => {
  const root = document.documentElement;
  const launch = document.querySelector('#find-doc');
  const fromGuide = !!document.querySelector('#guide-links');
  const base = new URL('.', document.currentScript.src);
  const lang =
    location.pathname.startsWith('/es/') || location.pathname.endsWith('-es.html')
      ? 'es'
      : root.lang;
  const shortcut = launch.querySelector('kbd');
  if (shortcut && /Mac|iPhone|iPad/.test(navigator.platform)) shortcut.textContent = '⌘ K';
  const t = (en, es) => (lang === 'es' ? es : en);
  const dialog = document.createElement('dialog');
  dialog.id = 'doc-search';
  dialog.lang = lang;
  dialog.setAttribute('aria-labelledby', 'lookup-title');
  dialog.innerHTML =
    '<div class="lookup-top"><label for="lookup" id="lookup-title">' +
    t('Search CatCSS', 'Buscar en CatCSS') +
    '</label><button type="button" aria-label="' +
    t('Close search', 'Cerrar búsqueda') +
    '"><span aria-hidden="true">×</span></button></div><input id="lookup" type="search" autofocus autocomplete="off" placeholder="' +
    t('Try tabs, .btn or spacing', 'Prueba pestañas, .btn o espaciado') +
    '"><div id="lookup-count" role="status"></div><div id="lookup-results"></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#lookup-results');
  const count = dialog.querySelector('#lookup-count');

  const categories = {
    intro: t('Introduction', 'Introducción'),
    design: t('Design', 'Diseño'),
    layout: t('Layout', 'Estructura'),
    utilities: t('Utilities', 'Utilidades'),
    movement: t('Motion', 'Movimiento'),
    components: t('Components', 'Componentes'),
    access: t('Accessibility', 'Accesibilidad'),
    resources: t('Resources', 'Recursos'),
    templates: t('Templates', 'Plantillas'),
    playground: 'Playground',
  };
  const row = document.createElement('div');
  row.className = 'lookup-filters';
  const category = document.createElement('select');
  category.setAttribute('aria-label', t('Category', 'Categoría'));
  category.add(new Option(t('All categories', 'Todas las categorías'), ''));
  for (const [value, name] of Object.entries(categories)) category.add(new Option(name, value));
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.textContent = t('Clear recent', 'Borrar recientes');
  row.append(category, clear);
  input.after(row);
  const hint = document.createElement('div');
  hint.className = 'lookup-hint';
  hint.textContent = t(
    '↑ ↓ Navigate · Enter Open · Esc Close',
    '↑ ↓ Navegar · Intro Abrir · Esc Cerrar',
  );
  dialog.append(hint);
  const key = 'catcss.search.' + lang;
  let recent = [];
  function remember(list) {
    recent = list;
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
  }
  clear.onclick = () => {
    remember([]);
    render();
    input.focus();
  };
  category.onchange = () => {
    render();
    input.focus();
  };
  const clean = (text) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/^\./, '');
  let items;
  let loading;
  function loadIndex() {
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      if (window.catDocsIndex) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = new URL('search-index.js', base).href;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('index'));
      };
      document.head.append(script);
    }).then(() => {
      items = window.catDocsIndex[lang].map(([href, label, tags, group]) => ({
        group,
        href,
        label,
        title: clean(label),
        tags: clean(tags),
      }));
      items.unshift(
        ...[
          ['learn', 'Learn CatCSS', 'Aprende CatCSS', 'tutorial interactive ejercicios'],
          ['reference', 'Class reference', 'Referencia de clases', 'classes utilities utilidades'],
          ['glossary', 'Glossary', 'Glosario', 'token cascade cascada'],
          ['advanced', 'Advanced guides', 'Guías avanzadas', 'responsive themes temas'],
          ['integrations', 'Integrations', 'Integraciones', 'react vue astro laravel django'],
          [
            'support',
            'Support CatCSS',
            'Apoya CatCSS',
            'donate sponsor donations patrocinio donaciones comunidad',
          ],
        ].map(([path, en, es, tags]) => ({
          href: (lang === 'es' ? '../es/' : '../') + path + '/',
          group: 'resources',
          title: clean(t(en, es)),
          label: t(en, es),
          tags,
        })),
        {
          href: lang === 'es' ? '../es/why/' : '../why/',
          group: 'resources',
          title: clean(t('Why CatCSS?', '¿Por qué CatCSS?')),
          label: t('Why CatCSS?', '¿Por qué CatCSS?'),
          tags: 'why por que elegir comparativa ventajas bootstrap tailwind html css',
        },
        ...[
          ['team', 'Team', 'Equipo', 'fran santaclara instagram youtube twitter'],
          ['faq', 'FAQ', 'Preguntas frecuentes', 'faq ayuda help'],
          ['releases', 'Releases', 'Versiones', 'releases changelog'],
          [
            'community',
            'Community guide',
            'Guía de la comunidad',
            'community contribute contribuir',
          ],
          ['conduct', 'Code of conduct', 'Código de conducta', 'conduct respeto'],
          ['privacy', 'Privacy', 'Privacidad', 'privacy datos'],
        ].map(([key, en, sp, tags]) => ({
          href: (lang === 'es' ? '../es/' : '../') + 'about/' + key + '/',
          group: 'resources',
          title: clean(t(en, sp)),
          label: t(en, sp),
          tags,
        })),
        {
          href: lang === 'es' ? '../es/built-with/' : '../built-with/',
          group: 'resources',
          title: clean(t('Built with CatCSS', 'Hecho con CatCSS')),
          label: t('Built with CatCSS', 'Hecho con CatCSS'),
          tags: 'built with catcss argo ephemeral operator kubernetes openshift demo comunidad community proyectos showcase',
        },
        {
          href: lang === 'es' ? '../es/?studio' : '../?studio',
          group: 'resources',
          title: 'catcss studio',
          label: 'CatCSS Studio',
          tags: 'studio editor codigo code html css',
        },
      );
    });
    return loading;
  }
  function render() {
    if (!items) return;
    const query = clean(input.value);
    const terms = query.split(/\s+/);
    const pool = items.filter((item) => !category.value || item.group === category.value);
    const matches = query
      ? pool.filter((item) => terms.every((term) => (item.title + ' ' + item.tags).includes(term)))
      : pool.filter((item) => !item.href.includes('#') || item.group === 'playground');
    function score(item) {
      if (item.title === query && query.startsWith('--')) return -3;
      if (item.title === query && !item.href.includes('#')) return -2;
      if (item.href.endsWith('#' + query)) return -1;
      if (item.title === query) return 0;
      if (item.tags.split(/\s+/).includes(query)) return 1;
      if (item.title.startsWith(query)) return 2;
      return item.title.includes(query) ? 3 : 4;
    }
    if (query) matches.sort((a, b) => score(a) - score(b));
    count.textContent =
      !query && !category.value
        ? t('Explore CatCSS', 'Explora CatCSS')
        : matches.length
          ? matches.length +
            (matches.length === 1 ? t(' result', ' resultado') : t(' results', ' resultados'))
          : t('No results. Try a shorter term.', 'Sin resultados. Prueba con menos palabras.');

    const showRecent = !query && !category.value && recent.length;
    clear.hidden = !showRecent;
    results.replaceChildren();
    if (showRecent) {
      const heading = document.createElement('strong');
      heading.textContent = t('Recently opened', 'Abiertos recientemente');
      results.append(heading);
      for (const href of recent) {
        const item = items.find((entry) => entry.href === href);
        if (item) addResult(item);
      }
      const all = document.createElement('strong');
      all.textContent = t('Explore', 'Explorar');
      results.append(all);
    }
    for (const item of matches) addResult(item);
    function addResult(item) {
      const link = document.createElement('a');
      link.href = fromGuide ? item.href : new URL(item.href, base).href;
      link.dataset.path = item.href;
      link.textContent = item.label;
      if (
        query &&
        !item.href.includes('#') &&
        item.tags.split(/\s+/).includes(query) &&
        !item.title.includes(query)
      ) {
        const term = document.createElement('code');
        term.textContent = query;
        link.append(' ', term);
      }
      const badge = document.createElement('small');
      badge.textContent = categories[item.group];
      link.append(badge);
      results.append(link);
    }
    results.scrollTop = 0;
  }
  launch.onclick = async () => {
    launch.setAttribute('aria-busy', 'true');
    try {
      await loadIndex();
    } catch {
      loading = null;
      count.textContent = t(
        'Search unavailable. Close and retry.',
        'Búsqueda no disponible. Cierra y vuelve a intentarlo.',
      );
      if (!document.querySelector('dialog[open]')) dialog.showModal();
      return;
    } finally {
      launch.removeAttribute('aria-busy');
    }
    if (dialog.open || document.querySelector('dialog[open]')) return;

    category.value = '';
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved))
        recent = saved.filter((href) => items.some((item) => item.href === href)).slice(0, 4);
    } catch {}
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  results.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    remember([link.dataset.path, ...recent.filter((h) => h !== link.dataset.path)].slice(0, 4));
    dialog.close();
    if (link.search === '?studio') {
      const studio = document.querySelector('[data-open-studio], .studio-launch');
      if (studio) {
        event.preventDefault();
        studio.click();
      }
      return;
    }
    if (link.pathname === location.pathname) {
      const destination =
        document.getElementById(link.hash.slice(1)) || document.querySelector('main');
      destination.tabIndex = -1;
      destination.focus();
    }
  });
  input.addEventListener('input', render);
  document.addEventListener('keydown', (event) => {
    if (document.querySelector('.cat-studio[open]')) return;
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'k' &&
      !event.altKey &&
      !event.isComposing
    ) {
      if (document.querySelector('dialog[open]:not(#doc-search)')) return;
      event.preventDefault();
      if (dialog.open) input.select();
      else launch.click();
    }
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.target === input && event.key === 'Enter') {
      event.preventDefault();
      results.querySelector('a')?.click();
      return;
    }
    if (event.target === category || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'ArrowDown';
    if (event.target !== input && !results.contains(event.target)) {
      input.focus();
      return;
    }
    const links = [...results.querySelectorAll('a')];
    const index = links.indexOf(event.target);
    const target = next ? links[index + 1] : links[index < 0 ? links.length - 1 : index - 1];
    (target || input).focus();
  });
})();
