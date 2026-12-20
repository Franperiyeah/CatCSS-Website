(() => {
  const bp = document.querySelector('#rp-point');
  const utility = document.querySelector('#rp-class');
  const sample = document.querySelector('#rp-sample');
  const spanish = document.documentElement.lang === 'es';
  utility.value = 'cat-flex-row';
  function refreshDemo() {
    const width = bp.selectedOptions[0].dataset.width;
    sample.className = 'cat-flex cat-gap-sm cat-flex-column ' + bp.value + ':cat-flex-row';
    document.querySelector('#rp-code').textContent =
      '<div class="' +
      sample.className +
      '">\n  <div>' +
      sample.children[0].textContent +
      '</div>\n  <div>' +
      sample.children[1].textContent +
      '</div>\n</div>';
    document.querySelector('#rp-status').textContent =
      window.innerWidth +
      ' px · ' +
      (matchMedia('(min-width: ' + width + 'px)').matches
        ? spanish
          ? 'Fila'
          : 'Row'
        : spanish
          ? 'Columna'
          : 'Column');
    document.querySelector('#rp-name').textContent = bp.value + ':' + utility.value;
  }
  bp.addEventListener('change', refreshDemo);
  utility.addEventListener('change', refreshDemo);
  window.addEventListener('resize', refreshDemo);
  refreshDemo();
})();
