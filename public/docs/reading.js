(() => {
  const es = document.documentElement.lang === 'es';
  const t = (en, sp) => (es ? sp : en);
  const get = (selector) => document.querySelector(selector);
  const make = (tag, cls, label) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (label) el.textContent = label;
    return el;
  };
  const header = get('body > header nav');
  const github = make('a', 'guide-github');
  github.href = 'https://github.com/Franperiyeah/CatCSS-Open-source';
  github.setAttribute('aria-label', 'GitHub');
  github.innerHTML =
    '<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5A10.7 10.7 0 0 0 8.6 22.35c.54.1.74-.23.74-.52v-2c-3 .65-3.63-1.26-3.63-1.26-.49-1.24-1.19-1.57-1.19-1.57-.98-.67.08-.66.08-.66 1.08.08 1.65 1.11 1.65 1.11.96 1.65 2.53 1.17 3.15.89.1-.7.38-1.17.69-1.44-2.39-.27-4.9-1.19-4.9-5.3 0-1.17.42-2.14 1.11-2.89-.11-.27-.48-1.36.1-2.84 0 0 .91-.29 2.96 1.1a10.3 10.3 0 0 1 5.4 0c2.06-1.39 2.96-1.1 2.96-1.1.59 1.48.22 2.57.11 2.84.69.75 1.11 1.72 1.11 2.89 0 4.12-2.52 5.02-4.92 5.29.39.34.73.99.73 2v2.94c0 .29.2.63.74.52A10.7 10.7 0 0 0 12 1.5Z"/></svg>';
  header.append(github);
  const blog = make('a', 'guide-blog', 'Blog');
  blog.href = es ? '/es/blog/' : '/blog/';
  const built = make('a', 'guide-blog guide-built', t('Built with CatCSS', 'Hecho con CatCSS'));
  built.title = built.textContent;
  built.setAttribute('aria-label', built.textContent);
  built.href = es ? '/es/built-with/' : '/built-with/';
  get('.gallery-link').after(built, blog);
  const shell = header.parentElement;
  new ResizeObserver(() =>
    document.documentElement.style.setProperty('--nav-height', shell.offsetHeight + 'px'),
  ).observe(shell);

  const components = make('a', 'guide-components', t('Components', 'Componentes'));
  components.href = es ? 'examples-es.html' : 'examples.html';
  get('.gallery-link').before(components);
  const nav = get('#guide-links');
  const groups = Array.from(nav.querySelectorAll('details'));
  const filter = make('input', 'guide-filter');
  filter.type = 'search';
  filter.placeholder = t('Filter guides', 'Filtrar guías');
  filter.setAttribute('aria-label', filter.placeholder);
  const empty = make('div', 'guide-empty');
  empty.setAttribute('role', 'status');
  nav.prepend(filter, empty);
  const clean = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  let previous;
  function apply() {
    const query = clean(filter.value);
    if (query && !previous) previous = groups.map((group) => group.open);
    if (query) nav.dataset.filtered = 'yes';
    let count = 0;
    groups.forEach((group, i) => {
      const whole = clean(group.querySelector('summary').textContent).includes(query);
      let found = false;
      for (const a of group.querySelectorAll('a')) {
        a.hidden = !whole && !clean(a.textContent).includes(query);
        if (!a.hidden) {
          count++;
          found = true;
        }
      }
      group.hidden = !found;
      if (query) group.open = found;
      else if (previous) group.open = previous[i];
    });
    if (!query) {
      previous = null;
      delete nav.dataset.filtered;
    }
    empty.textContent = count ? '' : t('No matching guides', 'No hay coincidencias');
  }
  filter.oninput = apply;
  filter.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filter.value) {
      e.stopPropagation();
      e.preventDefault();
      filter.value = '';
      apply();
    }
    if (e.key === 'Enter' && filter.value) nav.querySelector('a:not([hidden])')?.click();
  });
  const toc = get('.guide-toc nav');
  const mode = matchMedia('(max-width:1160px)');
  if (toc) {
    const expand = make('button', 'section-toggle', toc.querySelector('strong').textContent);
    toc.id = 'article-sections';
    expand.setAttribute('aria-controls', toc.id);
    toc.before(expand);
    function display(open) {
      expand.hidden = !mode.matches;
      toc.hidden = mode.matches && !open;
      expand.setAttribute('aria-expanded', String(!toc.hidden));
    }
    expand.onclick = () => display(toc.hidden);
    mode.addEventListener('change', () => display(false));
    display(false);
    toc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mode.matches) {
        display(false);
        expand.focus();
      }
    });
    for (const a of toc.querySelectorAll('a')) {
      const section = document.getElementById(a.hash.slice(1));
      if (!section) continue;
      section.tabIndex = -1;
      a.addEventListener('click', () => {
        if (mode.matches) {
          display(false);
          section.focus({ preventScroll: true });
        }
      });
      const heading = section.querySelector('h2');
      if (!heading) continue;
      const copy = make('button', 'copy-section');
      const label = t('Copy link to ', 'Copiar enlace a ') + heading.textContent;
      copy.setAttribute('aria-label', label);
      copy.title = label;
      copy.innerHTML =
        '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14l4-4M7 11l-2 2a4.24 4.24 0 0 0 6 6l3-3M17 13l2-2a4.24 4.24 0 0 0-6-6l-3 3"/></svg>';
      heading.after(copy);
      heading.classList.add('shareable');
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(a.href);
          notify(t('Link copied', 'Enlace copiado'));
        } catch {
          window.prompt(t('Copy this link', 'Copia este enlace'), a.href);
        }
      };
    }
  }
  const status = make('div', 'reading-status');
  status.setAttribute('role', 'status');
  document.body.append(status);
  let timer;
  function notify(text) {
    clearTimeout(timer);
    status.textContent = text;
    timer = setTimeout(() => (status.textContent = ''), 2100);
  }
  const bar = make('div', 'reading-progress');
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  const back = make('a', 'guide-up', t('Back to top ↑', 'Volver arriba ↑'));
  back.href = '#content';
  get('.guide-shortcuts').prepend(back);
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) + ')';
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  new ResizeObserver(update).observe(document.body);
  update();
})();
