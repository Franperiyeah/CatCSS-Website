const controls = document.getElementById('controls');
const preview = document.querySelector('.button-preview button');
let presses = 0;
function refresh() {
  preview.className = 'btn ' + document.getElementById('variant').value;
  preview.classList.toggle('cat-rounded-full', document.getElementById('round').checked);
  preview.disabled = document.getElementById('disable').checked;
  snippet.textContent = preview.outerHTML;
  feedback.textContent = '';
}
controls.hidden = false;

controls.addEventListener('change', refresh);
refresh();
preview.addEventListener('click', () => {
  document.getElementById('presses').textContent =
    (document.documentElement.lang === 'es' ? 'Pulsaciones: ' : 'Activations: ') + ++presses;
});
