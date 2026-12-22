(() => {
  const report = document.getElementById('report');
  if (!report) return;
  const es = report.lang === 'es';
  const button = report.querySelector('#try-export');
  const status = report.querySelector('#export-state');
  const preview = report.querySelector('#report-preview');
  const progress = report.querySelector('#report-progress');
  const ready = report.querySelector('#report-ready');
  const link = report.querySelector('#report-download');
  const csv = [
    es ? 'Proyecto,Progreso' : 'Project,Progress',
    'Costa Brava,75%',
    'Forma Studio,48%',
    'Orbit®,90%',
  ].join('\r\n');
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-busy') === 'true') return;
    report.querySelector('#report-empty').hidden = true;
    ready.hidden = true;
    preview.hidden = false;
    progress.value = 0;
    status.textContent = '0%';
    button.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    button.textContent = es ? 'Preparando…' : 'Preparing…';
    const timer = setInterval(() => {
      progress.value += 20;
      status.textContent = progress.value + '%';
      if (progress.value < 100) return;
      clearInterval(timer);
      link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv);
      preview.hidden = true;
      ready.hidden = false;
      status.textContent = es ? '100% · Informe listo' : '100% · Report ready';
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
      button.textContent = es ? 'Volver a preparar' : 'Prepare again';
    }, 400);
  });
})();
