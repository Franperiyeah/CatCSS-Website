(() => {
  const state = document.querySelector('#variant-state');
  const utility = document.querySelector('#variant-utility');
  const toggle = document.querySelector('#toggle-disabled');
  const button = document.querySelector('#state-preview');
  function update() {
    document.querySelector('#state-result').textContent = state.value + ':' + utility.value;
    button.disabled = toggle.checked;
    document.querySelector('#state-markup').textContent =
      '<button type="button"' +
      (button.disabled ? ' disabled' : '') +
      ' class="' +
      button.className +
      '">' +
      button.textContent.trim() +
      '</button>';
  }
  utility.value = 'cat-shadow-lg';
  for (const input of [state, utility, toggle]) input.addEventListener('change', update);
  update();
})();
