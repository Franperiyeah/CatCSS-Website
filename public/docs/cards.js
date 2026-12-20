const controls = document.getElementById('controls');
const preview = document.querySelector('.card-preview article');
function updateCard() {
  const variant = document.getElementById('variant').value;
  preview.className = 'card';
  if (variant) preview.classList.add('card-' + variant);
  for (const id of ['compact', 'centered'])
    preview.classList.toggle('card-' + id, document.getElementById(id).checked);
  snippet.textContent = preview.outerHTML.replace(/\n {10}/g, '\n');
  feedback.textContent = '';
}
controls.hidden = false;
controls.addEventListener('change', updateCard);
updateCard();
