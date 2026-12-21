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

  const shortcuts = document.createElement('div');
  shortcuts.className = 'guide-shortcuts';
  for (const [title, href] of [
    [t('Components', 'Componentes'), es ? 'examples-es.html' : 'examples.html'],
    ['GitHub', 'https://github.com/Franperiyeah/CatCSS-Open-source'],
  ]) {
    const link = document.createElement('a');
    link.textContent = title;
    link.href = href;
    shortcuts.append(link);
  }
  pager.after(shortcuts);
})();
