const { chromium } = require('@playwright/test');
const { mkdir, writeFile } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const routesOnly = process.argv.includes('--routes-only');
const axePath = routesOnly ? null : require.resolve('axe-core/axe.min.js');
const results = [];
async function scan(page, view, theme, lang, section) {
  const context = { view, theme, lang, section };
  if (routesOnly) {
    results.push(context);
    return;
  }
  const report = await page.evaluate(async () => {
    const { violations, incomplete, testEngine } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return { violations, incomplete, testEngine };
  });
  results.push({ ...context, ...report });
}
async function run() {
  const browser = await chromium.launch({
    channel:
      process.env.CATCSS_BROWSER ||
      (process.platform === 'win32' && !process.env.CI ? 'msedge' : undefined),
  });
  try {
    for (const [view, width] of [
      ['desktop', 1280],
      ['mobile', 375],
    ]) {
      for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({
          viewport: { width, height: 820 },
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        page.setDefaultTimeout(5000);
        for (const [lang, file] of [
          ['en', 'index'],
          ['es', 'es'],
        ]) {
          const guides = require('../docs-src/navigation.json')
            .flatMap((g) => g.pages.map((p) => p.key))
            .filter((key) => key !== 'examples')
            .map((key) => (key === 'index' ? 'home' : key));
          guides.push('examples');
          for (const guide of guides) {
            const name = guide === 'home' ? file : guide + (lang === 'es' ? '-es' : '');
            await page.goto(pathToFileURL(resolve('dist', 'docs', name + '.html')).href);
            if (!routesOnly) await page.addScriptTag({ path: axePath });
            await scan(page, view, theme, lang, guide);
            if (guide === 'home') {
              await page.click('#find-doc');
              await page.fill('#lookup', 'btn-primary');
              await scan(page, view, theme, lang, 'search');
              await page.keyboard.press('Escape');
            }
            if (guide === 'alerts' || guide === 'badges') {
              if (guide === 'alerts') await page.check('#dismiss');
              for (const variant of [
                'success',
                'warning',
                'danger',
                'info',
                ...(guide === 'badges' ? [''] : []),
              ]) {
                await page.selectOption('#variant', variant);
                await scan(page, view, theme, lang, guide + '-' + (variant || 'base'));
              }
            }
            if (['accordion', 'modal', 'tooltip', 'navbar'].includes(guide)) {
              const control = page.locator('.component-sample button').first();
              if (await control.isVisible()) {
                if (guide === 'tooltip') await control.focus();
                else await control.click();
                await scan(page, view, theme, lang, guide + '-open');
              }
            }
            if (guide === 'forms') {
              await page.locator('#demo-email').press('Enter');
              await scan(page, view, theme, lang, 'forms-error');
            }
          }
          const links = await page
            .locator('#components a')
            .evaluateAll((nodes) => nodes.map((a) => a.href));
          if (new Set(links).size !== 19) throw Error('Expected 19 examples');
          await page.goto(links[0]);
          if (!routesOnly) await page.addScriptTag({ path: axePath });
          for (const link of links) {
            const id = new URL(link).hash.slice(1);
            await page.goto(link);
            await page.waitForFunction(
              (key) => document.querySelector('.sheet:not([hidden])')?.dataset.page === key,
              id,
            );
            await scan(page, view, theme, lang, id);
          }
          console.log(view, theme, lang, links.length + guides.length, 'pages');
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  if (routesOnly) {
    console.log(results.length, 'routes verified without axe');
    return;
  }
  await mkdir('test-results', { recursive: true });
  await writeFile('test-results/axe.json', JSON.stringify(results, null, 2));
  const totals = new Map();
  let reviews = 0;
  for (const result of results) {
    reviews += result.incomplete.length;
    for (const rule of result.violations) {
      if (!totals.has(rule.id))
        totals.set(rule.id, {
          rule: rule.id,
          impact: rule.impact,
          nodes: 0,
          example:
            result.section + ' / ' + result.theme + ' / ' + result.lang + ' / ' + result.view,
        });
      totals.get(rule.id).nodes += rule.nodes.length;
    }
  }
  console.table([...totals.values()]);
  console.log(
    results.length,
    'scans;',
    totals.size,
    'rules violated;',
    reviews,
    'incomplete checks. See test-results/axe.json',
  );
  if (totals.size) process.exitCode = 1;
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
