const sample = document.querySelector('.component-sample');
const controls = document.getElementById('controls');
const spanishSample = document.documentElement.lang === 'es';
if (controls) {
  controls.hidden = false;
  const original = sample.innerHTML;
  function updateSample() {
    const choice = document.getElementById('variant').value;
    sample.innerHTML = original;
    switch (sample.dataset.example) {
      case 'lists': {
        const list = document.createElement(choice === 'numbered' ? 'ol' : 'ul');
        list.className = 'list list-' + choice;
        for (const item of sample.querySelectorAll('li')) {
          if (choice === 'icon') {
            const icon = document.createElement('span');
            icon.className = 'list-item-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = '✓';
            const badge = document.createElement('span');
            badge.className = 'badge badge-success';
            badge.textContent = spanishSample ? 'Hecho' : 'Done';
            item.prepend(icon);
            item.append(badge);
          }
          if (choice === 'horizontal') {
            const link = document.createElement('a');
            link.href = ['#usage', '#access', '#reference'][list.children.length];
            link.textContent = document.querySelector(link.hash + ' h2').textContent;
            item.replaceChildren(link);
          }
          list.append(item);
        }
        sample.replaceChildren(list);
        break;
      }
      case 'breadcrumbs':
        for (const separator of sample.querySelectorAll('.breadcrumb-separator'))
          separator.textContent = choice;
        break;
      case 'spinner': {
        const ring = sample.querySelector('.spinner');
        if (choice) ring.classList.add(choice);
        if (document.getElementById('done').checked) {
          ring.nextElementSibling.textContent = spanishSample
            ? 'Lecciones cargadas'
            : 'Lessons loaded';
          ring.remove();
        }
        break;
      }
    }
    snippet.textContent = sample.innerHTML.trim().replace(/>\s*</g, '>\n<');
    feedback.textContent = '';
  }
  controls.addEventListener('change', updateSample);
  updateSample();
}
