(() => {
  const group = document.querySelector('#period');
  group.addEventListener('click', (event) => {
    const choice = event.target.closest('button');
    if (!choice) return;
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === choice));
    }
    document.querySelector('#price').textContent = choice.dataset.price;
  });
})();
