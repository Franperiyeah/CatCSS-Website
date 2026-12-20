(() => {
  const $ = (q) => document.querySelector(q);
  const es = document.documentElement.lang === 'es',
    t = (en, sp) => (es ? sp : en);
  const get = (key, backup) => {
    try {
      return JSON.parse(localStorage.getItem('nido.' + key)) ?? backup;
    } catch {
      return backup;
    }
  };
  const set = (key, value) => {
    try {
      localStorage.setItem('nido.' + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };
  let prefs = get('prefs', { alias: 'Alex Mora', theme: 'system', compact: false });
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    document.documentElement.dataset.catTheme =
      prefs.theme === 'system' ? (scheme.matches ? 'dark' : 'light') : prefs.theme;
    document.body.classList.toggle('compact', prefs.compact);
    document
      .querySelectorAll('[data-name]')
      .forEach(
        (el) => (el.textContent = el.closest('h1') ? prefs.alias.split(' ')[0] : prefs.alias),
      );
    document.querySelectorAll('.person .cat-avatar,.profile .cat-avatar').forEach(
      (el) =>
        (el.textContent = prefs.alias
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join('')
          .toUpperCase()),
    );
  }
  scheme.addEventListener('change', apply);
  apply();
  if ($('#settings')) {
    $('#alias').value = prefs.alias;
    $('#theme').value = prefs.theme;
    $('#compact').checked = prefs.compact;
    $('#settings').onsubmit = (e) => {
      e.preventDefault();
      prefs = {
        alias: $('#alias').value.trim(),
        theme: $('#theme').value,
        compact: $('#compact').checked,
      };
      apply();
      $('#saved').textContent = set('prefs', prefs)
        ? t('Saved on this device', 'Guardado en este dispositivo')
        : t('Preview only', 'Solo vista previa');
    };
  }
  if ($('#login')) {
    const select = $('#account');
    select.onchange = () => {
      const v = select.value;
      $('#account-name').textContent = v;
      $('.person .cat-avatar').textContent = ['AM', 'LC', 'JD'][select.selectedIndex];
      $('#email').textContent = ['alex', 'lucia', 'jon'][select.selectedIndex] + '@example.com';
    };
    select.onchange();
    $('#login').onsubmit = (e) => {
      e.preventDefault();
      set('prefs', { ...prefs, alias: select.value });
      location.href = es ? 'dashboard-es.html' : 'dashboard.html';
    };
  }
  if ($('#rows')) {
    const rows = $('#rows'),
      dialog = $('#add'),
      filter = $('#filter');
    const states = get('checks', {}),
      custom = get('custom', []);
    function add(row, index) {
      const item = rows.firstElementChild.cloneNode(true);
      item.hidden = false;
      const input = item.querySelector('input');
      input.dataset.task = 'custom' + index;
      input.checked = false;
      item.querySelector('span').textContent = row.title;
      const badge = item.querySelector('small');
      badge.textContent = row.project;
      badge.className = 'badge b' + row.color;
      rows.prepend(item);
    }
    custom.forEach(add);
    for (const c of rows.querySelectorAll('input')) c.checked = states[c.dataset.task] ?? c.checked;
    function update() {
      let count = 0;
      for (const c of rows.querySelectorAll('input')) {
        states[c.dataset.task] = c.checked;
        if (c.checked) count++;
        c.closest('label').hidden =
          filter.value === 'done' ? !c.checked : filter.value === 'open' && c.checked;
      }
      $('#count').textContent =
        count + ' / ' + rows.children.length + t(' complete', ' completadas');
      set('checks', states);
    }
    rows.onchange = filter.onchange = update;
    update();
    $('#create').onclick = () => dialog.showModal();
    $('#dismiss').onclick = () => dialog.close();
    $('#new-task').onsubmit = (e) => {
      e.preventDefault();
      const select = $('#project');
      const data = {
        title: $('#title').value.trim(),
        project: select.value,
        color: select.selectedIndex,
      };
      add(data, custom.length);
      custom.push(data);
      set('custom', custom);
      filter.value = 'all';
      update();
      dialog.close();
      e.target.reset();
      rows.firstElementChild.querySelector('input').focus();
    };
  }
  for (const btn of document.querySelectorAll('[data-cycle]'))
    btn.onclick = () => {
      const yearly = btn.dataset.cycle === '1';
      for (const choice of document.querySelectorAll('[data-cycle]'))
        choice.setAttribute('aria-pressed', String(choice === btn));
      for (const el of document.querySelectorAll('[data-price]')) {
        if (+el.dataset.price === 0) continue;
        const rate = Number(el.dataset.price) * (yearly ? 0.8 : 1);
        el.textContent = rate + ' €';
        el.nextElementSibling.textContent = yearly
          ? rate * 12 + ' € ' + t('billed yearly', 'al año')
          : t('Billed monthly', 'Facturación mensual');
      }
    };
})();
