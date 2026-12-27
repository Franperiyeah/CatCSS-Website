for (const lab of document.querySelectorAll('[data-lab22]')) {
  const one = (selector) => lab.querySelector(selector);
  for (const slider of lab.querySelectorAll('[data-width22]'))
    slider.oninput = () => {
      const width = slider.value + 'rem';
      slider.previousElementSibling.textContent = width;
      slider.parentElement.nextElementSibling.firstElementChild.style.width = width;
    };
  const opener = one('[data-open22]');
  if (opener) {
    const dialog = one('dialog');
    opener.onclick = () => dialog.showModal();
    dialog.onclose = () => opener.focus();
    for (const close of lab.querySelectorAll('[data-close22]'))
      close.onclick = () => dialog.close();
    if (one('[data-rtl22]'))
      one('[data-rtl22]').onchange = (e) => (dialog.dir = e.target.checked ? 'rtl' : 'ltr');
  }
  const chip = one('#pending');
  if (chip) chip.onclick = () => (chip.ariaPressed = String(chip.ariaPressed !== 'true'));
  if (one('[data-quality]'))
    one('[data-quality]').oninput = (e) => (one('output').value = e.target.value + '%');
  if (one('[data-confirm22]'))
    one('[data-confirm22]').onclick = (e) => {
      if (
        confirm(
          document.documentElement.lang === 'es'
            ? '¿Eliminar esta acción de muestra?'
            : 'Remove this sample action?',
        )
      )
        e.target.disabled = true;
    };
  const brand = one('[data-brand22]');
  if (brand)
    brand.onchange = one('[data-theme22]').onchange = () => {
      const card = one('[data-preview] section');
      card.dataset.catTheme = one('[data-theme22]').value;
      if (brand.value) card.dataset.catBrand = brand.value;
      else delete card.dataset.catBrand;
      if (brand.value === 'custom') card.style.cssText = brand.dataset.custom;
      else card.removeAttribute('style');
      lab.closest('section').querySelector('pre code').textContent = card.outerHTML;
    };
  const tabs = [...lab.querySelectorAll('[data-cat-tabs="manual"] [role=tab]')];
  tabs.forEach((tab, i) => {
    tab.onclick = () => {
      for (const other of tabs) {
        const on = tab === other;
        other.setAttribute('aria-selected', String(on));
        other.classList.toggle('active', on);
        other.tabIndex = on ? 0 : -1;
        one('#' + other.getAttribute('aria-controls')).hidden = !on;
      }
      tab.focus();
    };
    tab.onkeydown = (e) => {
      const target = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 }[e.key];
      if (target !== undefined) {
        e.preventDefault();
        tabs[target].click();
      }
    };
  });
}
