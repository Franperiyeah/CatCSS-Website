for (const lab of document.querySelectorAll('.utility-lab')) {
  const stage = lab.querySelector('.lab-stage');
  const box = stage.firstElementChild;
  const target = box.querySelector('.cat-absolute') || box.querySelector('.cat-h-auto') || box;

  const output = lab.querySelector('output');
  if (output)
    box.querySelector('button').onclick = () => (output.value = String(Number(output.value) + 1));
  const select = lab.querySelector('select');
  const code = lab.querySelector('pre code');
  const run = lab.querySelector('button');
  function showCode() {
    code.textContent = box.outerHTML.replace(/\s*\n\s*/g, ' ').trim();
  }
  function update() {
    target.className = [lab.dataset.base, select.value].filter(Boolean).join(' ');
    showCode();
  }
  lab.querySelector('.lab-controls').hidden = false;
  select.addEventListener('change', update);
  if (run)
    run.addEventListener('click', () => {
      if (
        target.classList.contains('cat-overflow-y-auto') &&
        select.value.startsWith('cat-scroll-')
      ) {
        target.scrollTo({ top: target.scrollTop ? 0 : target.scrollHeight });
        return;
      }
      if (select.value.startsWith('cat-animate')) {
        target.className = lab.dataset.base;
        void target.offsetWidth;
        update();
      } else {
        const lifted = target.classList.toggle('cat-shadow-xl');
        target.classList.toggle('cat-shadow-sm', !lifted);
        showCode();
      }
    });
  update();
}
