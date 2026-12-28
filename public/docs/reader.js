(() => {
  const es = document.documentElement.lang === 'es';
  const controls = document.querySelector('.reading');
  const guided = document.querySelectorAll('.guided, [data-explanation="guided"]');
  const technical = document.querySelectorAll('.technical, [data-explanation="technical"]');
  const key = 'catcss.docs.reading';
  function choose(level) {
    const basic = level === 'guided';
    for (const section of guided) section.hidden = !basic;
    for (const section of technical) section.hidden = basic;
    for (const button of controls.querySelectorAll('button'))
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.level === (basic ? 'guided' : 'technical')),
      );
  }
  if (controls) {
    controls.hidden = false;
    try {
      choose(localStorage.getItem(key));
    } catch {
      choose('technical');
    }
    controls.addEventListener('click', (event) => {
      const level = event.target.dataset.level;
      if (!level) return;
      choose(level);
      try {
        localStorage.setItem(key, level);
      } catch {}
    });
  }
  const editorURL = new URL('assets/editor.min.js', document.currentScript.src).href;
  let loading;
  async function launch(button, code) {
    if (!loading)
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = editorURL;
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          reject(new Error('editor'));
        };
        document.head.append(script);
      });
    button.disabled = true;
    try {
      await loading;
      button.disabled = false;
      button.focus();
      window.catOpenEditor(code);
    } catch {
      loading = undefined;
      button.disabled = false;
      button.textContent = es ? 'Reintentar' : 'Retry';
    }
  }
  // Keep the header demo separate from each snippet's draft.
  const studio = document.createElement('button');
  studio.type = 'button';
  studio.className = 'studio-launch';
  studio.setAttribute('aria-haspopup', 'dialog');
  studio.setAttribute('aria-label', 'CatCSS Studio');
  studio.innerHTML =
    '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg><span>CatCSS </span>Studio';
  document.querySelector('.gallery-link').after(studio);
  const starter = document.createElement('code');
  const t = (en, sp) => (es ? sp : en);
  starter.textContent = `<article class="cat-panel cat-p-lg">
  <span class="badge badge-success">CatCSS Studio</span>
  <h1>${t('Hello, world!', '¡Hola, mundo!')}</h1>
  <p>${t('Edit this text and watch the preview change.', 'Cambia este texto y mira cómo se actualiza la vista previa.')}</p>

  <div class="cat-flex cat-flex-column md:cat-flex-row cat-gap-sm cat-mt-lg">
    <button class="btn btn-primary" data-cat-dialog="hello">
      ${t('Say hello', 'Saludar')}
    </button>
    <button class="btn btn-secondary" data-cat-dialog="tip">
      ${t('Try a challenge', 'Probar un reto')}
    </button>
  </div>
</article>

<dialog class="cat-dialog" id="hello" aria-labelledby="welcome">
  <h2 id="welcome">${t('Hello from CatCSS!', '¡Hola desde CatCSS!')}</h2>
  <p>${t('Change the heading in the editor and click again.', 'Cambia el título en el editor y vuelve a pulsar el botón.')}</p>
  <button class="btn btn-primary" data-cat-close>${t('Close', 'Cerrar')}</button>
</dialog>

<dialog class="cat-dialog" id="tip" aria-labelledby="challenge">
  <h2 id="challenge">${t('From column to row', 'De columna a fila')}</h2>
  <p>${t('Switch from 375 to 768 px. Then replace md:cat-flex-row with lg:cat-flex-row and compare the buttons again.', 'Cambia de 375 a 768 px. Después sustituye md:cat-flex-row por lg:cat-flex-row y vuelve a comparar los botones.')}</p>
  <button class="btn btn-primary" data-cat-close>${t('Got it', 'Entendido')}</button>
</dialog>`;
  studio.addEventListener('click', () => launch(studio, starter));
  for (const opener of document.querySelectorAll('[data-open-studio]'))
    opener.addEventListener('click', () => launch(opener, starter));
  if (new URLSearchParams(location.search).has('studio'))
    (document.querySelector('[data-open-studio]') || studio).click();
  const token =
    /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|<\/?[\w!-]+|[\w:-]+(?=\s*=)|"[^"]*"|'[^']*'|--[\w-]+|\.[\w-]+(?=\s*[{,])|[\w-]+(?=\s*:)|#[\da-f]+|\b\d+(?:\.\d+)?(?:px|rem|%)?|\bnpm\b|\/?>/gi;
  for (const pre of document.querySelectorAll('main pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const shell = document.createElement('div');
    shell.className = 'cat-code';
    const bar = document.createElement('div');
    bar.className = 'cat-code-bar';
    const name = document.createElement('span');
    const existing = code.id === 'snippet' ? document.getElementById('copy') : null;
    const copy = existing || document.createElement('button');
    copy.type = 'button';
    copy.className = 'cat-code-copy';
    const label = es ? 'Copiar' : 'Copy';
    copy.textContent = label;
    copy.setAttribute('aria-live', 'polite');
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'open-studio';
    edit.textContent = es ? 'Editar' : 'Edit';
    edit.setAttribute('aria-haspopup', 'dialog');
    edit.addEventListener('click', () => launch(edit, code));
    bar.append(name, edit, copy);
    pre.before(shell);
    shell.append(bar, pre);
    function highlight() {
      const raw = code.textContent;
      const file =
        pre.dataset.file ||
        (/^\s*npm\b/.test(raw)
          ? 'Terminal'
          : raw.includes('<')
            ? 'index.html'
            : raw.includes('{') || raw.includes('--cat-') || raw.trim().startsWith('@import')
              ? 'styles.css'
              : /^(const |let |document\.)/.test(raw)
                ? 'app.js'
                : es
                  ? 'Clase'
                  : 'Class');
      name.textContent = file;
      edit.hidden =
        !/\.html$/.test(file) || !/<(?!link\b|meta\b|script\b|style\b)[a-z][\w-]*[\s>]/i.test(raw);
      shell.hidden = !raw.trim();
      const frag = document.createDocumentFragment();
      let offset = 0;
      for (const m of raw.matchAll(token)) {
        const value = m[0];
        frag.append(raw.slice(offset, m.index));
        const span = document.createElement('span');
        span.className =
          'syntax-' +
          (/^(<!--|\/\*)/.test(value)
            ? 'note'
            : /^['"#\d]/.test(value)
              ? 'value'
              : /^(<|\.|npm)/.test(value)
                ? 'tag'
                : /^\/?>/.test(value)
                  ? 'mark'
                  : 'key');
        span.textContent = value;
        frag.append(span);
        offset = m.index + value.length;
      }
      frag.append(raw.slice(offset));
      observer.disconnect();
      code.replaceChildren(frag);
      observer.observe(code, { childList: true, subtree: true, characterData: true });
      if (pre.scrollWidth > pre.clientWidth) pre.tabIndex = 0;
    }
    const observer = new MutationObserver(highlight);
    highlight();
    if (!existing)
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = es ? 'Copiado' : 'Copied';
        } catch {
          const selection = getSelection();
          selection.removeAllRanges();
          selection.selectAllChildren(code);
          copy.textContent = es ? 'Seleccionado' : 'Selected';
        }
        setTimeout(() => (copy.textContent = label), 1800);
      });
  }
})();

// Group the existing links after Studio and the guide tools have been mounted.
document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelector('body > header nav');
  if (!links || !links.querySelector('.gallery-link')) return;
  const es = document.documentElement.lang === 'es';
  const t = (en, sp) => (es ? sp : en);
  const prefix = es ? '/es/' : '/';
  const guide = !!document.querySelector('#guide-links');
  const studio = links.querySelector('.studio-launch');
  const anchor = document.createComment('navigation');
  studio.before(anchor);
  function link(label, href) {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    if (location.pathname === href) a.setAttribute('aria-current', 'page');
    return a;
  }
  const about = (slug, en, sp) => link(t(en, sp), prefix + 'about/' + slug + '/');
  const sections = [
    [
      'ecosystem',
      t('Ecosystem', 'Ecosistema'),
      [
        links.querySelector(guide ? '.guide-components' : 'a[href*="examples"]'),
        links.querySelector('.gallery-link'),
        links.querySelector('.built-link,.guide-built'),
        link(
          'Playground',
          (guide ? '../' : '/') + 'examples/playground/' + t('index', 'es') + '.html',
        ),
        links.querySelector('a[href$="/blog/"]'),
      ],
    ],
    [
      'about',
      t('About', 'Acerca de'),
      [
        about('faq', 'FAQ', 'Preguntas frecuentes'),
        about('team', 'Team', 'Equipo'),
        about('releases', 'Releases', 'Versiones'),
        about('community', 'Community guide', 'Guía de la comunidad'),
        about('conduct', 'Code of conduct', 'Código de conducta'),
        about('privacy', 'Privacy', 'Privacidad'),
      ],
    ],
    [
      'help',
      t('Support', 'Ayuda'),
      [
        link(
          t('Getting started', 'Primeros pasos'),
          (guide ? '' : '/docs/') + t('start.html', 'start-es.html'),
        ),
        link(
          t('Report a framework issue', 'Informar de un fallo en CatCSS'),
          'https://github.com/Franperiyeah/CatCSS-Open-source/issues',
        ),
        link(
          t('Report a website issue', 'Informar de un fallo en la web'),
          'https://github.com/Franperiyeah/CatCSS-Website/issues',
        ),
      ],
    ],
  ];
  const narrow = matchMedia('(max-width: 860px)');
  const menus = [];
  function close(except) {
    for (const menu of menus) if (menu !== except) menu.open = false;
  }
  function render() {
    menus.splice(0).forEach((item) => item.remove());
    const compact = guide && narrow.matches;
    const groups = compact
      ? [['explore', t('Explore', 'Explorar'), sections.flatMap(([, , items]) => items)]]
      : sections;
    for (const [key, label, items] of groups) {
      const menu = document.createElement('details');
      menu.className = 'site-group';
      menu.dataset.section = key;
      const title = document.createElement('summary');
      title.textContent = label;
      const panel = document.createElement('div');
      panel.className = 'site-list';
      for (const a of items.filter(Boolean)) panel.append(a);
      menu.append(title, panel);
      anchor.before(menu);
      menus.push(menu);
      title.addEventListener('click', () => close(menu));
      title.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          close(menu);
          menu.open = true;
          panel.querySelector('a').focus();
        }
      });
    }
  }
  render();
  if (guide) narrow.addEventListener('change', render);
  document.addEventListener('click', (e) => {
    if (!menus.some((m) => m.contains(e.target))) close();
  });
  document.addEventListener('focusin', (e) => close(menus.find((m) => m.contains(e.target))));
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      const current = menus.find((m) => m.open);
      if (current) {
        e.preventDefault();
        e.stopPropagation();
        close();
        current.querySelector('summary').focus();
      }
    },
    true,
  );
});
