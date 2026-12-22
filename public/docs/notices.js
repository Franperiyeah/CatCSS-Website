const controls = document.getElementById('controls');
const preview = document.querySelector('.notice-preview').firstElementChild;
const variant = document.getElementById('variant');
const dismiss = document.getElementById('dismiss');
const restore = document.getElementById('restore');
function renderNotice() {
  const option = variant.selectedOptions[0];
  preview.hidden = false;
  if (dismiss) {
    preview.className = 'alert alert-' + option.value;
    const message = document.createElement('span');
    message.textContent = option.dataset.message;
    preview.replaceChildren(message);
    if (dismiss.checked) {
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'alert-close';
      close.dataset.catDismiss = 'alert';
      close.dataset.catFocus = 'restore';
      close.setAttribute(
        'aria-label',
        document.documentElement.lang === 'es' ? 'Cerrar alerta' : 'Close alert',
      );
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '×';
      close.append(icon);
      preview.append(close);
    }
  } else {
    preview.className = option.value ? 'badge badge-' + option.value : 'badge';
    preview.classList.toggle('cat-rounded-full', document.getElementById('pill').checked);
    preview.textContent = option.dataset.message;
  }
  snippet.textContent = preview.outerHTML;
  feedback.textContent = '';
}
controls.hidden = false;
controls.addEventListener('change', renderNotice);
restore?.addEventListener('click', renderNotice);
renderNotice();
