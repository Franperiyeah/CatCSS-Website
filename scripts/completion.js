// Autocomplete is loaded with Studio only.
const { base, variants, colors } = assets.catalog;
const names = [...Object.keys(base), ...variants];
const words = {
  'background-color': ['Background color', 'Color de fondo'],
  color: ['Text color', 'Color del texto'],
  'border-color': ['Border color', 'Color del borde'],
  'font-weight': ['Text weight', 'Grosor del texto'],
  'font-size': ['Text size', 'Tamaño de letra'],
  'font-family': ['Typeface', 'Tipografía'],
  'text-align': ['Text alignment', 'Alineación del texto'],
  'line-height': ['Line height', 'Interlineado'],
  'border-radius': ['Round corners', 'Redondea las esquinas'],
  'box-shadow': ['Element shadow', 'Sombra del elemento'],
  'align-items': ['Align on the cross axis', 'Alinea en el eje transversal'],
  'justify-content': ['Distribute on the main axis', 'Distribuye en el eje principal'],
  'flex-wrap': ['Allow wrapping', 'Permite varias líneas'],
  'flex-direction': ['Arrange children', 'Ordena los elementos'],
  'pointer-events': ['Pointer interaction', 'Interacción del puntero'],
  'user-select': ['Text selection', 'Selección de texto'],
  'scroll-behavior': ['Scrolling behavior', 'Desplazamiento'],
  display: ['Layout mode', 'Distribución'],
  gap: ['Space between items', 'Separación entre elementos'],
  margin: ['Outer spacing', 'Margen exterior'],
  padding: ['Inner spacing', 'Relleno interior'],
  width: ['Width', 'Ancho'],
  height: ['Height', 'Altura'],
  border: ['Border', 'Borde'],
  overflow: ['Overflow', 'Desbordamiento'],
  opacity: ['Opacity', 'Opacidad'],
  position: ['Position', 'Posición'],
  cursor: ['Cursor shape', 'Forma del cursor'],
  visibility: ['Visibility', 'Visibilidad'],
  flex: ['Flexible column', 'Columna flexible'],
  transition: ['Transition', 'Transición'],
  animation: ['Animation', 'Animación'],
  inset: ['Position offsets', 'Distancias al borde'],
  top: ['Top offset', 'Distancia superior'],
  bottom: ['Bottom offset', 'Distancia inferior'],
  left: ['Left offset', 'Distancia izquierda'],
  right: ['Right offset', 'Distancia derecha'],
};
const special = {
  'cat-flex': ['Create a flex container', 'Crea un contenedor flexible'],
  'cat-flex-column': ['Stack vertically', 'Apila en vertical'],
  'cat-flex-row': ['Arrange horizontally', 'Coloca en fila'],
  'cat-grid': ['Use CSS Grid', 'Activa CSS Grid'],
  'cat-hidden': ['Remove from layout', 'Oculta sin reservar espacio'],
  'cat-sr-only': ['Screen reader text', 'Texto para lectores de pantalla'],
  'cat-container': ['Centered container', 'Contenedor centrado'],
  'cat-cluster': ['Group items with wrapping', 'Agrupa en varias líneas'],
  'cat-panel': ['Content panel', 'Panel de contenido'],
  'cat-avatar': ['Profile avatar', 'Avatar de perfil'],
  'cat-skip-link': ['Skip navigation', 'Saltar la navegación'],
  'cat-progress': ['Progress bar', 'Barra de progreso'],
  btn: ['Base button', 'Botón base'],
  card: ['Content card', 'Tarjeta de contenido'],
  'btn-primary': ['Primary action', 'Acción principal'],
  'btn-secondary': ['Secondary action', 'Acción secundaria'],
};
function describe(name, prop) {
  const phrase =
    special[name] || words[prop] || words[prop.split('-')[0]] || words[prop.split('-').at(-1)];
  return phrase ? t(...phrase) : t('Component style', 'Estilo de componente');
}
// Only suggest inside the class value of the current start tag.
function classToken() {
  const { value, selectionStart: pos, selectionEnd } = editor;
  if (pos !== selectionEnd) return;
  const start = value.lastIndexOf('<', pos - 1);
  if (start < 0 || value.lastIndexOf('<!--', pos - 1) > value.lastIndexOf('-->', pos - 1)) return;
  const before = value.slice(start, pos);
  const tag = /^<[a-z][\w:-]*/i.exec(before);
  if (!tag) return;
  let offset = tag[0].length;
  const attr = /\s+([^\s=<>/"']+)(?:\s*=\s*(?:"([^"]*)("|$)|'([^']*)('|$)|([^\s>"']+)))?/y;
  while (offset < before.length) {
    attr.lastIndex = offset;
    const m = attr.exec(before);
    if (!m) return;
    offset = attr.lastIndex;
    if (m[1].toLowerCase() !== 'class' || offset !== before.length || m[3] || m[5]) continue;
    const left = m[2] ?? m[4] ?? m[6];
    if (left === undefined) return;
    const prefix = left.match(/[^\s]*$/)[0];
    if (!/^[\w:-]*$/.test(prefix)) return;
    const right = value.slice(pos).split(/["'<>]/, 1)[0];
    const suffix = right.match(/^[\w:-]*/)[0];
    const other = new Set(
      (left.slice(0, left.length - prefix.length) + ' ' + right.slice(suffix.length)).split(/\s+/),
    );
    return { prefix, from: pos - prefix.length, to: pos + suffix.length, other };
  }
}
const popup = document.createElement('div');
popup.id = 'studio-completion';
popup.hidden = true;
const list = document.createElement('div');
list.id = 'studio-options';
list.tabIndex = 0;
list.setAttribute('role', 'listbox');
list.setAttribute('aria-label', t('Class suggestions', 'Sugerencias de clases'));
const hint = document.createElement('div');
hint.className = 'suggest-hint';
popup.append(list, hint);
dialog.append(popup);
editor.setAttribute('aria-autocomplete', 'list');
editor.setAttribute('aria-controls', list.id);
editor.setAttribute('aria-keyshortcuts', 'Control+Space');
let context,
  options = [],
  active = 0;
function dismiss() {
  popup.hidden = true;
  editor.removeAttribute('aria-activedescendant');
  context = null;
}
function positionList() {
  if (popup.hidden) return;
  const bounds = dialog.getBoundingClientRect(),
    box = editor.getBoundingClientRect();
  const walker = document.createTreeWalker(painted, NodeFilter.SHOW_TEXT);
  let left = editor.selectionStart,
    rect;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (left <= node.length) {
      const range = document.createRange();
      range.setStart(node, left);
      range.collapse(true);
      rect = range.getBoundingClientRect();
      break;
    }
    left -= node.length;
  }
  const y = rect?.height ? rect.top : box.top + 12;
  const below = bounds.bottom - y - 30,
    above = y - bounds.top - 8;
  const down = below >= 215 || below > above;
  list.style.maxHeight = Math.min(250, Math.max(80, (down ? below : above) - 42)) + 'px';
  const x = Math.min((rect?.left || box.left) - bounds.left, bounds.width - popup.offsetWidth - 8);
  popup.style.left = Math.max(8, x) + 'px';
  popup.style.top =
    dialog.scrollTop +
    Math.max(6, down ? y - bounds.top + 25 : y - bounds.top - popup.offsetHeight - 6) +
    'px';
}
function selectOption(i) {
  list.children[active]?.setAttribute('aria-selected', 'false');
  active = (i + options.length) % options.length;
  const row = list.children[active];
  row.setAttribute('aria-selected', 'true');
  editor.setAttribute('aria-activedescendant', row.id);
  if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
  if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
    list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  hint.textContent =
    active +
    1 +
    ' / ' +
    options.length +
    t(
      '   ·   ↑ ↓ move   ·   Enter insert   ·   Esc close',
      '   ·   ↑ ↓ mover   ·   Intro insertar   ·   Esc cerrar',
    );
}
function suggest(manual = false) {
  dismiss();
  const token = classToken();
  if (!token || (!manual && !token.prefix)) return;
  const query = token.prefix.toLowerCase();
  options = names.filter((name) => name.startsWith(query) && !token.other.has(name));
  if (
    !options.length ||
    (!manual && options.length === 1 && options[0] === query && token.to === editor.selectionStart)
  )
    return;
  context = token;
  const frag = document.createDocumentFragment();
  options.forEach((name, i) => {
    const key = name.split(':').at(-1);
    const [prop, value] = base[key];
    const row = document.createElement('div');
    row.id = 'studio-option-' + i;
    row.dataset.index = i;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', 'false');
    const label = document.createElement('b');
    label.textContent = name;
    const desc = document.createElement('span');
    desc.textContent = describe(key, prop);
    const code = document.createElement('code');
    code.textContent = prop + ': ' + value;
    row.append(label, desc, code);
    if (colors[key]) {
      const color =
        (key.startsWith('cat-bg-') && custom[key.slice(7)]) ||
        colors[key][theme.value === 'dark' ? 1 : 0];
      const chip = document.createElement('i');
      chip.style.backgroundColor = color;
      chip.title = color;
      label.prepend(chip);
    }
    frag.append(row);
  });
  list.replaceChildren(frag);
  list.scrollTop = 0;
  popup.hidden = false;
  active = 0;
  positionList();
  selectOption(0);
}
function accept(i) {
  if (!context) return;
  const { from, to } = context;
  dismiss();
  editor.focus({ preventScroll: true });
  editor.setRangeText(options[i], from, to, 'end');
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  dismiss();
}
editor.addEventListener('input', (e) => {
  if (e.isComposing) dismiss();
  else suggest();
});
editor.addEventListener('compositionend', () => suggest());
function completionKeys(e) {
  if (e.isComposing) return;
  if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
    e.preventDefault();
    suggest(true);
    return;
  }
  if (popup.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    editor.focus({ preventScroll: true });
    dismiss();
    return;
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    selectOption(active + (e.key === 'ArrowDown' ? 1 : -1));
    return;
  }
  if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
    e.preventDefault();
    accept(active);
    return;
  }
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Tab', 'PageUp', 'PageDown'].includes(e.key))
    dismiss();
}
editor.addEventListener('keydown', completionKeys);
list.addEventListener('keydown', completionKeys);
editor.addEventListener('click', () => suggest());
editor.addEventListener('blur', (e) => {
  if (e.relatedTarget !== list) dismiss();
});
list.addEventListener('blur', (e) => {
  if (e.relatedTarget !== editor) dismiss();
});
list.addEventListener('mousedown', (e) => e.preventDefault());
list.addEventListener('click', (e) => {
  const item = e.target.closest('[data-index]');
  if (item) accept(Number(item.dataset.index));
});
editor.addEventListener('scroll', positionList);
dialog.addEventListener('close', dismiss);
window.addEventListener('resize', positionList);
