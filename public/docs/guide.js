const menu = document.querySelector('.guide-nav');
const toggle = menu.querySelector('button');
const links = document.getElementById('guide-links');
const narrow = matchMedia('(max-width: 959px)');
function setMenu(open) {
  toggle.hidden = !narrow.matches;
  toggle.setAttribute('aria-expanded', String(open));
  links.hidden = narrow.matches && !open;
}
for (const group of links.querySelectorAll('details')) {
  const key = 'catcss.docs.group.' + group.dataset.group;
  if (!group.open) {
    try {
      group.open = localStorage.getItem(key) === 'open';
    } catch {}
  }
  group.addEventListener('toggle', () => {
    if (links.dataset.filtered) return;
    try {
      localStorage.setItem(key, group.open ? 'open' : 'closed');
    } catch {}
  });
}
setMenu(false);
const currentPage = links.querySelector('[aria-current="page"]');
if (!narrow.matches && currentPage && currentPage.offsetTop > menu.clientHeight - 80)
  menu.scrollTop = currentPage.offsetTop - 120;
narrow.addEventListener('change', () => setMenu(false));
toggle.addEventListener('click', () => setMenu(links.hidden));
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && narrow.matches) {
    setMenu(false);
    toggle.focus();
  }
});
links.addEventListener('click', (event) => {
  if (event.target.matches('a[href^="#"]')) setMenu(false);
});
const alternate = document.querySelector('header a[lang]');
const translation = alternate.getAttribute('href');
function syncSection() {
  alternate.setAttribute('href', translation + location.hash);
  for (const anchor of document.querySelectorAll('.guide-toc a')) {
    if (anchor.hash === location.hash) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  }
}
addEventListener('hashchange', syncSection);
syncSection();

const tocLinks = [...document.querySelectorAll('.guide-toc a')];
function updateLocation() {
  const active =
    window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      ? tocLinks.at(-1)
      : tocLinks
          .filter(
            (link) =>
              document.getElementById(link.hash.slice(1))?.getBoundingClientRect().top <= 120,
          )
          .at(-1);
  for (const link of tocLinks) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
if (tocLinks.length) {
  addEventListener('scroll', updateLocation, { passive: true });
  addEventListener('load', updateLocation);
}
const snippet = document.getElementById('snippet');
const copyButton = document.getElementById('copy');
const feedback = document.getElementById('feedback');
if (copyButton) {
  const spanishButtons = document.documentElement.lang === 'es';
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(snippet.textContent);
      feedback.textContent = spanishButtons ? 'HTML copiado' : 'HTML copied';
    } catch {
      const selection = getSelection();
      selection.removeAllRanges();
      selection.selectAllChildren(snippet);
      feedback.textContent = spanishButtons
        ? 'Código seleccionado. Usa el comando Copiar.'
        : 'Code selected. Use the Copy command.';
    }
  });
}
