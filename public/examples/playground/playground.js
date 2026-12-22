const get = (id) => document.getElementById(id);
const es = document.documentElement.lang === 'es';
const language = get('language');
function syncLanguage() {
  language.hash = location.hash;
}
syncLanguage();
addEventListener('hashchange', syncLanguage);
let group = '';
for (const [category, id, title, , html] of catalog) {
  if (group !== category) {
    group = category;
    get('menu').insertAdjacentHTML('beforeend', '<h2>' + group + '</h2>');
  }
  get('menu').insertAdjacentHTML('beforeend', '<a href="#' + id + '">' + title + '</a>');
  const section = document.createElement('section');
  section.className = 'sheet';
  section.hidden = true;
  section.dataset.page = id;
  section.innerHTML =
    '<div class="tools">' +
    (es ? 'Vista previa' : 'Preview') +
    ' <button>' +
    (es ? 'Copiar HTML' : 'Copy HTML') +
    '</button></div><div class="sample">' +
    html +
    '</div><pre tabindex="0"><code></code></pre>';
  const code = section.querySelector('code');
  code.textContent = html;
  const [context, exercise] = lessons[id];
  const notes = document.createElement('div');
  notes.className = 'lesson';
  for (const [label, text] of [
    [es ? 'Cuándo usarlo' : 'When to use it', context],
    [es ? 'Pruébalo' : 'Try it', exercise],
  ]) {
    const heading = document.createElement('h2');
    heading.textContent = label;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    notes.append(heading, paragraph);
  }
  section.querySelector('.sample').after(notes);
  const copy = section.querySelector('button');
  copy.setAttribute('aria-live', 'polite');
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = es ? 'Copiado' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent = 'Ctrl + C';
    }
    setTimeout(() => (copy.textContent = es ? 'Copiar HTML' : 'Copy HTML'), 2000);
  };
  get('pages').append(section);
}
function revealMenuItem() {
  const menu = get('menu');
  const active = menu.querySelector('[aria-current="page"]');
  if (!active || active.hidden || menu.scrollWidth <= menu.clientWidth) return;
  const item = active.getBoundingClientRect();
  const bounds = menu.getBoundingClientRect();
  if (item.left < bounds.left || item.right > bounds.right)
    menu.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
}
window.addEventListener('resize', revealMenuItem);
function show() {
  const [category, id, title, intro] =
    catalog.find((x) => x[1] === location.hash.slice(1)) || catalog[0];
  get('crumb').textContent =
    category + ' / ' + String(catalog.length) + (es ? ' ejemplos' : ' examples');
  get('title').textContent = title;
  get('intro').textContent = intro;
  document.title = title + ' · CatCSS';
  for (const item of get('menu').querySelectorAll('a')) {
    if (item.hash === '#' + id) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  revealMenuItem();
  for (const section of get('pages').children) section.hidden = section.dataset.page !== id;
}
function theme() {
  const value = get('theme').value;
  if (value) document.documentElement.dataset.catTheme = value;
  else delete document.documentElement.dataset.catTheme;
  const dark = value ? value === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  for (const id of ['bar', 'shell']) get(id).toggleAttribute('data-dark', dark);
  document.querySelector('#bar .guide img').src = dark
    ? '../../branding/logos/catcss-dark.svg'
    : '../../branding/logos/catcss.svg';
  const palette = document.querySelector('[data-page="colores"]');
  const keys = [
    'background',
    'surface',
    'text',
    'link',
    'primary',
    'primary-hover',
    'secondary',
    'secondary-hover',
    'success',
    'danger',
    'warning',
    'info',
  ];
  const root = getComputedStyle(document.documentElement);
  const colors = keys.map((key) => {
    const role = key.replace('-hover', '');
    const ink = ['background', 'surface'].includes(key)
      ? 'text'
      : ['text', 'link'].includes(key)
        ? 'background'
        : 'on-' + role;
    return { key, ink };
  });
  const samples = document.createElement('div');
  samples.className = 'swatches';
  const lines = [];
  for (const { key, ink } of colors) {
    const block = document.createElement('div');
    const sample = document.createElement('i');
    const bg = '--cat-color-' + key;
    const fg = '--cat-color-' + ink;
    sample.style.backgroundColor = 'var(' + bg + ')';
    sample.style.color = 'var(' + fg + ')';
    sample.textContent = 'Aa';
    block.append(sample, key, document.createElement('br'), root.getPropertyValue(bg).trim());
    samples.append(block);
    lines.push('<div style="background:var(' + bg + ');color:var(' + fg + ')">' + key + '</div>');
  }
  palette.querySelector('.sample').replaceChildren(samples);
  palette.querySelector('code').textContent = lines.join('\n');
}
get('filter').oninput = () => {
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  for (const a of get('menu').querySelectorAll('a'))
    a.hidden = !clean(a.textContent).includes(clean(get('filter').value));
  for (const h of get('menu').querySelectorAll('h2')) h.hidden = Boolean(get('filter').value);
  revealMenuItem();
};
document.querySelector('a[href="#main"]').onclick = (event) => {
  event.preventDefault();
  get('main').focus();
  get('main').scrollIntoView();
};
get('theme').onchange = theme;
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
addEventListener('hashchange', () => {
  show();
  get('main').focus();
  window.scrollTo(0, 0);
});
theme();
show();
