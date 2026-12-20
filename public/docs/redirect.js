// Keep links to the original single-page guide working.
const sections = {
  home: [],
  choose: ['why'],
  start: ['getting-started', 'customization'],
  foundations: ['palette', 'semantic', 'typography', 'spacing', 'borders'],
  examples: ['components', 'api'],
  brand: ['brand'],
};
const hash = location.hash.slice(1);
if (
  [
    'palette',
    'semantic',
    'typography',
    'spacing',
    'borders',
    'shadows',
    'motion',
    'opacity',
    'position',
    'overflow',
    'interaction',
  ].includes(hash)
) {
  const suffix = document.documentElement.lang === 'es' ? '-es' : '';
  location.replace(hash + suffix + '.html' + location.search + location.hash);
} else if (!location.pathname.includes('/foundations'))
  for (const [page, ids] of Object.entries(sections)) {
    if (ids.includes(hash)) {
      const suffix = document.documentElement.lang === 'es' ? '-es' : '';
      location.replace(page + suffix + '.html' + location.search + location.hash);
      break;
    }
  }
