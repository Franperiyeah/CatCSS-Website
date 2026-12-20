(() => {
  const picker = document.querySelector('#color-role');
  const preview = document.querySelector('#color-example');
  const result = document.querySelector('#color-code');
  function paint() {
    const role = picker.value;
    preview.className =
      'cat-p-md cat-rounded-md cat-border cat-border-' +
      role +
      ' cat-bg-' +
      role +
      ' cat-text-on-' +
      role;
    preview.textContent = picker.selectedOptions[0].textContent;
    result.textContent = '<div class="' + preview.className + '">' + preview.textContent + '</div>';
  }
  picker.addEventListener('change', paint);
  paint();
})();
