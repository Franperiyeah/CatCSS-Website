(() => {
  const root = document.documentElement;
  const es = root.lang === 'es';
  const t = (english, spanish) => (es ? spanish : english);
  const toolbar = document.querySelector('header nav');
  toolbar.setAttribute(
    'aria-label',
    t('Examples, Studio and preferences', 'Ejemplos, Studio y preferencias'),
  );
  const tools = document.createElement('div');
  tools.className = 'doc-tools';
  tools.innerHTML =
    '<button id="find-doc" type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k"><span>' +
    t('Search', 'Buscar') +
    '</span><kbd>' +
    (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K') +
    '</kbd></button><label>' +
    t('Theme', 'Tema') +
    ' <select id="doc-theme"><option value="system">' +
    t('System', 'Sistema') +
    '</option><option value="light">' +
    t('Light', 'Claro') +
    '</option><option value="dark">' +
    t('Dark', 'Oscuro') +
    '</option></select></label>';
  toolbar.querySelector('.gallery-link').after(tools);
  function save(key, value) {
    try {
      localStorage.setItem('catcss.docs.' + key, value);
    } catch {
      /* Allow private browsing. */
    }
  }
  for (const entry of toolbar.querySelectorAll('a[lang],b')) {
    entry.dataset.short = (entry.lang || root.lang).toUpperCase();
    if (entry.lang) entry.setAttribute('aria-label', entry.textContent);
  }
  const language = toolbar.querySelector('a[lang]');
  language.addEventListener('click', () => save('language', language.lang));
  const theme = tools.querySelector('select');
  const source = toolbar.querySelector('source');
  function setTheme(mode) {
    if (mode === 'system') delete root.dataset.catTheme;
    else root.dataset.catTheme = mode;
    source.media =
      mode === 'system' ? '(prefers-color-scheme: dark)' : mode === 'dark' ? 'all' : 'not all';
    theme.value = mode;
  }
  setTheme(root.dataset.catTheme || 'system');
  theme.onchange = () => {
    setTheme(theme.value);
    save('theme', theme.value);
  };
  addEventListener('pageshow', (event) => {
    if (event.persisted) {
      try {
        setTheme(localStorage.getItem('catcss.docs.theme') || 'system');
      } catch {}
    }
  });
  const pages = [...document.querySelectorAll('#guide-links a:not([href^="#"])')];
  const position = pages.findIndex((a) => a.hasAttribute('aria-current'));
  const pager = document.createElement('nav');
  pager.className = 'doc-pager';
  pager.setAttribute('aria-label', t('Reading order', 'Orden de lectura'));
  for (const step of [-1, 1]) {
    const page = pages[position + step];
    if (!page) continue;
    const link = document.createElement('a');
    link.rel = step === 1 ? 'next' : 'prev';
    link.href = page.href;
    const label = document.createElement('span');
    label.textContent = step === 1 ? t('Next →', 'Siguiente →') : t('← Previous', '← Anterior');
    link.append(label, page.textContent.trim());
    pager.append(link);
  }
  document.querySelector('main').append(pager);
  const launch = tools.querySelector('button');
  const dialog = document.createElement('dialog');
  dialog.id = 'doc-search';
  dialog.setAttribute('aria-labelledby', 'lookup-title');
  dialog.innerHTML =
    '<div class="lookup-top"><label for="lookup" id="lookup-title">' +
    t('Search documentation', 'Buscar en la documentación') +
    '</label><button type="button" aria-label="' +
    t('Close search', 'Cerrar búsqueda') +
    '">×</button></div><input id="lookup" type="search" autofocus autocomplete="off" placeholder="' +
    t('Try tabs, .btn or spacing', 'Prueba pestañas, .btn o espaciado') +
    '"><div id="lookup-count" role="status"></div><div id="lookup-results"></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#lookup-results');
  const count = dialog.querySelector('#lookup-count');
  const clean = (text) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/^\./, '');
  const items = window.catDocsIndex[root.lang].map(([href, label, tags]) => ({
    href,
    label,
    title: clean(label),
    tags: clean(tags),
  }));
  function render() {
    const query = clean(input.value);
    const terms = query.split(/\s+/);
    const matches = query
      ? items.filter((item) => terms.every((term) => (item.title + ' ' + item.tags).includes(term)))
      : items.filter((item) => !item.href.includes('#'));
    function score(item) {
      if (item.href.endsWith('#' + query)) return -1;
      if (item.title === query) return 0;
      if (item.tags.split(/\s+/).includes(query)) return 1;
      if (item.title.startsWith(query)) return 2;
      return item.title.includes(query) ? 3 : 4;
    }
    if (query) matches.sort((a, b) => score(a) - score(b));
    count.textContent = !query
      ? t('All guides', 'Todas las guías')
      : matches.length
        ? matches.length +
          (matches.length === 1 ? t(' result', ' resultado') : t(' results', ' resultados'))
        : t('No results. Try a shorter term.', 'Sin resultados. Prueba con menos palabras.');
    results.replaceChildren();
    for (const item of matches) {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      if (query && item.tags.split(/\s+/).includes(query) && !item.title.includes(query)) {
        const term = document.createElement('code');
        term.textContent = query;
        link.append(' ', term);
      }
      results.append(link);
    }
    results.scrollTop = 0;
  }
  launch.onclick = () => {
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  results.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    dialog.close();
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
      results.firstElementChild?.click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'ArrowDown';
    if (event.target !== input && !results.contains(event.target)) {
      input.focus();
      return;
    }
    const target =
      event.target === input
        ? next
          ? results.firstElementChild
          : results.lastElementChild
        : next
          ? event.target.nextElementSibling
          : event.target.previousElementSibling;
    (target || input).focus();
  });
})();
