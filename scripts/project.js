// Studio project state. The original source distinguishes variants of the same snippet.
const projectPanel = $('#studio-settings'),
  saved = $('#studio-saved');
const fields = ['primary', 'secondary', 'font', 'space', 'radius'];
const control = (k) => $('#studio-' + k);
const fonts = {
  system: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
  sans: 'Arial, sans-serif',
};
const defaults = { font: 'system', space: '16', radius: '8' };
let projectKey,
  custom = {},
  initialMode;
function defaultColor(k) {
  return assets.catalog.colors['cat-bg-' + k][theme.value === 'dark' ? 1 : 0];
}
function syncPanel() {
  for (const k of fields) control(k).value = custom[k] ?? defaults[k] ?? defaultColor(k);
  for (const k of ['space', 'radius'])
    $('#studio-' + k + '-value').textContent = control(k).value + 'px';
}
function themeCSS() {
  const rules = [];
  const add = (key, value) => rules.push('  --cat-' + key + ': ' + value + ';');
  for (const k of ['primary', 'secondary']) {
    const color = custom[k];
    if (!color) continue;
    const linear = color
      .slice(1)
      .match(/../g)
      .map((hex) => {
        const x = parseInt(hex, 16) / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
    const darkText = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722 > 0.179;
    add('color-' + k, color);
    add('color-on-' + k, darkText ? '#000000' : '#ffffff');
    add(
      'color-' + k + '-hover',
      'color-mix(in srgb, ' + color + ' 88%, ' + (darkText ? 'white' : 'black') + ')',
    );
  }
  if (custom.font) add('font-family', fonts[custom.font]);
  if (custom.space)
    for (const [k, f] of Object.entries({ xs: 0.25, sm: 0.5, md: 1, lg: 1.5, xl: 2 }))
      add('spacing-' + k, (custom.space * f) / 16 + 'rem');
  if (custom.radius)
    for (const [k, f] of Object.entries({ sm: 0.5, md: 1, lg: 1.5, form: 0.625 }))
      add('border-radius-' + k, Math.round(custom.radius * f) + 'px');
  return ':root[data-cat-theme] {\n' + rules.join('\n') + '\n}\n';
}
function restoreProject() {
  initialMode =
    document.documentElement.dataset.catTheme ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const source = current.isConnected
    ? location.pathname + ':' + Array.from(document.querySelectorAll('pre code')).indexOf(current)
    : 'starter';
  let id = 0;
  for (let i = 0; i < original.length; i++) id = (Math.imul(id, 31) + original.charCodeAt(i)) | 0;
  projectKey = 'catcss.studio.v1:' + document.documentElement.lang + ':' + source + ':' + id;
  let state = drafts.get(current);
  saved.textContent = '';
  try {
    if (state?.original !== original) state = JSON.parse(localStorage.getItem(projectKey));
  } catch {
    saved.textContent = t('Storage unavailable', 'Sin almacenamiento local');
  }
  custom = {};
  theme.value = initialMode;
  editor.value = original;
  if (state?.original === original && typeof state.value === 'string') {
    editor.value = state.value;
    if (['light', 'dark'].includes(state.mode)) theme.value = state.mode;
    for (const k of fields) {
      const v = state.custom?.[k];
      if (typeof v !== 'string') continue;
      const input = control(k);
      input.value = v;
      if (input.value === v) custom[k] = v;
    }
    saved.textContent = t('Draft restored', 'Borrador recuperado');
  }
  projectPanel.hidden = true;
  control('customize').setAttribute('aria-expanded', 'false');
  syncPanel();
}
function saveProject() {
  const data = { original, value: editor.value, mode: theme.value, custom: { ...custom } };
  drafts.set(current, data);
  try {
    localStorage.setItem(projectKey, JSON.stringify(data));
    saved.textContent = t('Saved locally', 'Guardado local');
  } catch {
    saved.textContent = t('Memory only · download a copy', 'Solo en memoria · descarga una copia');
  }
}
control('customize').onclick = () => {
  projectPanel.hidden = !projectPanel.hidden;
  control('customize').setAttribute('aria-expanded', String(!projectPanel.hidden));
};
for (const k of fields)
  control(k).oninput = () => {
    custom[k] = control(k).value;
    syncPanel();
    saveProject();
    draw();
  };
control('defaults').onclick = () => {
  custom = {};
  syncPanel();
  saveProject();
  draw();
};
theme.onchange = () => {
  syncPanel();
  saveProject();
  draw();
};
control('clear').onclick = () => {
  if (
    !confirm(
      t(
        'Delete this draft and restore the original HTML and theme?',
        '¿Eliminar este borrador y restaurar el HTML y el tema originales?',
      ),
    )
  )
    return;
  drafts.delete(current);
  editor.value = original;
  theme.value = initialMode;
  custom = {};
  syncPanel();
  draw();
  try {
    localStorage.removeItem(projectKey);
    saved.textContent = t('Draft deleted', 'Borrador eliminado');
  } catch {
    saved.textContent = t('Could not delete local copy', 'No se pudo borrar la copia local');
  }
};
// ZIP STORE: UTF-8 files, local headers, central directory and end record.
function projectZip(files) {
  const parts = [],
    directory = [],
    encode = new TextEncoder();
  let offset = 0,
    bytes = 0;
  function header(length) {
    const data = new Uint8Array(length),
      view = new DataView(data.buffer);
    return [data, (at, n) => view.setUint16(at, n, true), (at, n) => view.setUint32(at, n, true)];
  }
  for (const [path, text] of Object.entries(files)) {
    const name = encode.encode(path),
      body = encode.encode(text);
    let crc = -1;
    for (const byte of body) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    const [local, u16, u32] = header(30);
    u32(0, 0x04034b50);
    u16(4, 20);
    u16(6, 2048);
    u16(12, 33);
    u32(14, ~crc);
    u32(18, body.length);
    u32(22, body.length);
    u16(26, name.length);
    const [central, short, long] = header(46);
    long(0, 0x02014b50);
    short(4, 20);
    central.set(local.subarray(4), 6);
    long(42, offset);
    parts.push(local, name, body);
    directory.push(central, name);
    offset += 30 + name.length + body.length;
    bytes += 46 + name.length;
  }
  const [end, short, long] = header(22);
  long(0, 0x06054b50);
  short(8, directory.length / 2);
  short(10, directory.length / 2);
  long(12, bytes);
  long(16, offset);
  return new Blob([...parts, ...directory, end], { type: 'application/zip' });
}
control('zip').onclick = () => {
  const doc = example(true);
  downloadFile(
    projectZip({
      'index.html': doc.html,
      'LICENSE-CatCSS.txt': assets.license,
      'css/catcss.min.css': assets.css,
      'css/theme.css': themeCSS(),
      'js/catcss.min.js': assets.js,
    }),
    'catcss-studio.zip',
  );
  editorStatus.textContent = doc.filtered
    ? t('ZIP exported with omissions', 'ZIP exportado con omisiones')
    : t('ZIP exported', 'ZIP exportado');
};
