(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const rows = [...document.querySelectorAll('tr[data-state]')];
  const filters = [...document.querySelectorAll('#filters button')];
  const pages = [...document.querySelectorAll('.cat-pagination button')];
  let filter = 0;
  function render(page) {
    const list = rows.filter((row) => !filter || Number(row.dataset.state) === filter);
    const visible = list.slice(page * 3, page * 3 + 3);
    for (const row of rows) row.hidden = !visible.includes(row);
    filters.forEach((b, i) => b.setAttribute('aria-pressed', String(i === filter)));
    pages.forEach((b, i) => {
      b.hidden = i * 3 >= list.length;
      if (i === page) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    document.querySelector('#count').textContent =
      page * 3 +
      1 +
      '–' +
      (page * 3 + visible.length) +
      (root.lang === 'es' ? ' de ' : ' of ') +
      list.length;
  }
  filters.forEach((b, i) =>
    b.addEventListener('click', () => {
      filter = i;
      render(0);
    }),
  );
  pages.forEach((b, i) => b.addEventListener('click', () => render(i)));
  function setTheme(dark) {
    root.dataset.catTheme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
  }
  setTheme(matchMedia('(prefers-color-scheme: dark)').matches);
  theme.addEventListener('click', () => setTheme(root.dataset.catTheme !== 'dark'));
  function mark() {
    for (const link of document.querySelectorAll('.cat-sidebar a[href^="#"]')) {
      if (link.hash === (location.hash || '#overview'))
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', mark);
  mark();
  render(0);
})();
