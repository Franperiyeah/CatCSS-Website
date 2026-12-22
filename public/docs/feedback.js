(() => {
  const button = document.querySelector('#try-export');
  if (!button) return;
  const progress = document.querySelector('#report-progress');
  const label = document.querySelector('#export-state');
  const preview = document.querySelector('#report-preview');
  const es = document.documentElement.lang === 'es';
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    button.textContent = es ? 'Exportando…' : 'Exporting…';
    preview.hidden = false;
    progress.value = 0;
    label.textContent = '0%';
    const timer = setInterval(() => {
      progress.value += 20;
      label.textContent = progress.value + '%';
      if (progress.value < 100) return;
      clearInterval(timer);
      preview.hidden = true;
      label.textContent = es ? '100% · Simulación completada' : '100% · Simulation complete';
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
      button.textContent = es ? 'Repetir simulación' : 'Run again';
    }, 400);
  });
})();
