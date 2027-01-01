const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const local = (file) => pathToFileURL(resolve('dist', file)).href;
const start = local('examples/playground/index.html');
function contrast([text, background]) {
  function luminance(color) {
    const [r, g, b] = color
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((n) => Number(n) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const a = luminance(text),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
test('Overview card stays readable when switching themes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(start);
  const card = page.locator('[data-page="resumen"] .card');
  for (const [mode, bg] of [
    ['light', 'rgb(248, 249, 250)'],
    ['dark', 'rgb(23, 32, 51)'],
    ['light', 'rgb(248, 249, 250)'],
    ['', 'rgb(23, 32, 51)'],
  ]) {
    await page.selectOption('#theme', mode);
    await expect(card).toHaveCSS('background-color', bg);
    for (const selector of ['.card-header', '.card-body p']) {
      const colors = await card.evaluate(
        (el, s) => [
          getComputedStyle(el.querySelector(s)).color,
          getComputedStyle(el).backgroundColor,
        ],
        selector,
      );
      expect(contrast(colors), mode + ' ' + selector).toBeGreaterThanOrEqual(4.5);
    }
  }
});
for (const [file, lang] of [
  ['index', 'en'],
  ['es', 'es'],
]) {
  test(lang + ' guide and all playground links', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(local('docs/' + file + '.html'));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('main pre:visible')).toHaveCount(0);
    for (const key of ['choose', 'start', 'brand', 'foundations', 'examples']) {
      const path = key + (lang === 'es' ? '-es' : '') + '.html';
      const toggle = page.locator('.guide-nav button');
      if (await toggle.isVisible()) await toggle.click();
      const group = page
        .locator('#guide-links details')
        .filter({ has: page.locator('a[href="' + path + '"]') })
        .first();
      if (!(await group.evaluate((el) => el.open))) await group.locator('summary').click();
      await page
        .locator('.guide-nav a[href="' + path + '"]')
        .first()
        .click();
      await expect(page.locator('#guide-links [aria-current]')).toHaveAttribute('href', path);
      await expect(page.locator('nav a[lang]')).toHaveAttribute(
        'href',
        key + (lang === 'en' ? '-es' : '') + '.html',
      );
      if (key === 'choose') await expect(page.locator('#why dt')).toHaveCount(3);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        path,
      ).toBe(true);
    }
    const urls = await page
      .locator('#components a')
      .evaluateAll((nodes) => nodes.map((a) => a.href));
    expect(new Set(urls).size).toBe(19);
    for (const url of urls) {
      await page.goto(url);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const lesson = page.locator('.sheet:visible .lesson');
      await expect(lesson.locator('h2').last()).toHaveText(lang === 'es' ? 'Pruébalo' : 'Try it');
      await expect(lesson.locator('p')).toHaveCount(2);
      await expect(page.locator('.sheet:visible')).toHaveAttribute(
        'data-page',
        new URL(url).hash.slice(1),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        url,
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
test('Language switch keeps the active section', async ({ page }) => {
  await page.goto(start + '#tarjetas');
  await expect(page.locator('#title')).toHaveText('Cards');
  await page.click('#language');
  await expect(page.locator('#title')).toHaveText('Tarjetas');
  await page.click('#language');
  await expect(page.locator('#title')).toHaveText('Cards');
});
test('Keyboard opens the accordion and switches tabs', async ({ page }) => {
  await page.goto(start + '#acordeon');
  const headers = page.locator('.accordion-header');
  await headers.first().press('Enter');
  await expect(page.locator('.accordion-content').first()).toBeVisible();
  await headers.last().press('Space');
  await expect(page.locator('.accordion-content').first()).toBeHidden();
  await expect(page.locator('.accordion-content').last()).toBeVisible();
  await page.goto(start + '#tabs');
  await page.locator('.tab').last().press('Enter');
  await expect(page.locator('.tab-content:visible')).toHaveText('Visual styles');
});
test('Native example dialog closes with Escape', async ({ page }) => {
  await page.goto(start + '#modal');
  const trigger = page.getByRole('button', { name: 'Open dialog' });
  await trigger.click();
  await expect(page.locator('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});
for (const file of ['index', 'es']) {
  test(file + ' palette has 88 readable shades in descending luminance order', async ({ page }) => {
    await page.goto(local('docs/' + file + '.html') + '#palette', { waitUntil: 'commit' });
    await page.waitForURL(/palette(-es)?\.html#palette$/);
    const rows = page.locator('#scales div');
    await expect(rows).toHaveCount(8);
    const keys = new Set();
    for (const row of await rows.all()) {
      const shades = await row.locator('button').evaluateAll((nodes) =>
        nodes.map((el) => {
          const style = getComputedStyle(el);
          return {
            key: el.title.split(' ')[0],
            color: style.color,
            bg: style.backgroundColor,
            level: el.textContent,
          };
        }),
      );
      expect(shades.map((s) => Number(s.level))).toEqual([
        50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
      ]);
      let previous = Infinity;
      for (const shade of shades) {
        keys.add(shade.key);
        expect(contrast([shade.color, shade.bg]), shade.key).toBeGreaterThanOrEqual(4.5);
        const ratio = contrast(['rgb(0, 0, 0)', shade.bg]);
        expect(ratio, shade.key).toBeLessThan(previous);
        previous = ratio;
      }
    }
    expect(keys.size).toBe(88);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}

for (const theme of ['light', 'dark']) {
  test(theme + ' semantic pairs and button hover contrast', async ({ page }) => {
    await page.goto(start + '#colores');
    await page.selectOption('#theme', theme);
    const pairs = await page.locator('.swatches i').evaluateAll((nodes) =>
      nodes.map((el) => {
        const style = getComputedStyle(el);
        return [style.color, style.backgroundColor];
      }),
    );
    expect(pairs).toHaveLength(12);
    for (const pair of pairs) expect(contrast(pair), pair.join(' / ')).toBeGreaterThanOrEqual(4.5);
    await page.goto(start + '#botones');
    for (const role of ['primary', 'secondary']) {
      const button = page.locator('[data-page="botones"] .btn-' + role);
      for (const hover of [false, true]) {
        if (hover) await button.hover();
        const pair = await button.evaluate((el) => [
          getComputedStyle(el).color,
          getComputedStyle(el).backgroundColor,
        ]);
        expect(contrast(pair), role + ' hover=' + hover).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test('Both guides show live typography and semantic colors', async ({ page }) => {
  for (const file of ['index', 'es']) {
    await page.goto(local('docs/semantic' + (file === 'es' ? '-es' : '') + '.html'));
    await expect(page.locator('.role-grid')).toBeVisible();
    await page.goto(local('docs/typography' + (file === 'es' ? '-es' : '') + '.html'));
    await expect(page.locator('.type-scale span')).toHaveCount(8);
    await expect(page.locator('.type-scale .cat-text-lg')).toHaveCSS('font-size', '18px');
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Guide navigation supports keyboard and keeps the translated section', async ({ page }) => {
  await page.goto(local('docs/foundations-es.html'));
  const button = page.locator('.guide-nav button');
  const mobile = page.viewportSize().width < 960;
  if (mobile) {
    await button.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.press('Space');
  }
  await page.locator('#guide-links a[href="spacing-es.html"]').click();
  await expect(page.locator('h1#spacing')).toBeInViewport();
  if (mobile) await expect(page.locator('#guide-links')).toBeHidden();
  else await expect(page.locator('.guide-nav')).toBeInViewport();
  await page.locator('header a[lang]').click();
  await expect(page).toHaveURL(/spacing[.]html$/);
  await expect(page.locator('h1#spacing')).toBeInViewport();
});

test('The button editor keeps the example and HTML in sync', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/examples' + suffix + '.html'));
    await page.locator('main a[href="buttons' + suffix + '.html"]').click();
    const button = page.locator('.button-preview button');
    await page.selectOption('#variant', 'btn-secondary');
    await page.check('#round');
    await expect(button).toHaveClass('btn btn-secondary cat-rounded-full');
    await button.press('Enter');
    await button.press('Space');
    await expect(page.locator('#presses')).toContainText('2');
    await page.check('#disable');
    await expect(button).toBeDisabled();
    await expect(page.locator('#snippet')).toHaveText(await button.evaluate((el) => el.outerHTML));
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text;
          },
        },
      }),
    );
    await page.click('#copy');
    expect(await page.evaluate(() => window.copied)).toBe(
      await button.evaluate((el) => el.outerHTML),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Card editor and copied markup match in both languages and themes', async ({ page }) => {
  for (const lang of ['en', 'es']) {
    await page.goto(local('docs/cards' + (lang === 'es' ? '-es' : '') + '.html'));
    await page.check('#compact');
    await page.check('#centered');
    const card = page.locator('.card-preview article');
    for (const colorScheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme });
      for (const variant of ['primary', 'secondary', 'success', 'danger', 'warning', 'info', '']) {
        await page.selectOption('#variant', variant);
        await expect(card).toHaveClass(
          'card' + (variant ? ' card-' + variant : '') + ' card-compact card-centered',
        );
        await expect(page.locator('#snippet')).toHaveText(
          await card.evaluate((el) => el.outerHTML),
        );
        await expect(card.locator('footer')).toHaveCSS('text-align', 'right');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
      }
    }
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text;
          },
        },
      }),
    );
    await page.click('#copy');
    expect(await page.evaluate(() => window.copied)).toBe(
      await page.locator('#snippet').textContent(),
    );
  }
});

test('Form validation, recovery and reset work in both languages', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/brand' + suffix + '.html'));
    await expect(page.locator('header nav a[lang]')).toHaveCount(1);
    await expect(page.locator('#guide-links a[href="forms' + suffix + '.html"]')).toHaveCount(1);
    await page.goto(local('docs/forms' + suffix + '.html'));
    const field = page.locator('#demo-email'),
      error = page.locator('#demo-error');
    await expect(error).toBeHidden();
    await page.locator('#email-demo button[type=submit]').click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAttribute('aria-describedby', 'demo-help demo-error');
    await expect(error).toBeVisible();
    await field.fill('ana');
    await field.press('Enter');
    await expect(error).toContainText('ana@example.com');
    await field.fill('ana@example.com');
    await expect(error).toBeHidden();
    await expect(field).toHaveAttribute('aria-describedby', 'demo-help');
    await field.press('Enter');
    await expect(page.locator('#result')).toContainText(suffix ? 'Formato válido' : 'Valid format');
    await page.locator('#email-demo button[type=reset]').click();
    await expect(field).toHaveValue('');
    await expect(page.locator('#result')).toBeEmpty();
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
test('Alerts close by keyboard and restore focus, badges keep legacy colors', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/alerts' + suffix + '.html'));
    await page.check('#dismiss');
    await page.selectOption('#variant', 'warning');
    const alert = page.locator('.notice-preview .alert');
    await expect(page.locator('#snippet')).toHaveText(await alert.evaluate((el) => el.outerHTML));
    for (const key of ['Enter', 'Space']) {
      await page.locator('.alert-close').press(key);
      await expect(alert).toBeHidden();
      await expect(page.locator('#restore')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(alert).toBeVisible();
    }
    await page.locator('main a[href="badges' + suffix + '.html"]').click();
    await page.check('#pill');
    for (const variant of ['success', 'warning', 'danger', 'info']) {
      await page.selectOption('#variant', variant);
      const badge = page.locator('.notice-preview .badge');
      await expect(page.locator('#snippet')).toHaveText(await badge.evaluate((el) => el.outerHTML));
      await expect(badge).toHaveClass('badge badge-' + variant + ' cat-rounded-full');
      const match = await badge.evaluate((el, v) => {
        const old = el.cloneNode(true);
        old.className = 'badge ' + v;
        el.after(old);
        const colors = (node) =>
          [getComputedStyle(node).backgroundColor, getComputedStyle(node).color].join('/');
        const same = colors(el) === colors(old);
        old.remove();
        return same;
      }, variant);
      expect(match).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
for (const suffix of ['', '-es']) {
  test('Eight component guides ' + (suffix || 'en'), async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    for (const key of [
      'lists',
      'navbar',
      'breadcrumbs',
      'accordion',
      'tabs',
      'modal',
      'tooltip',
      'spinner',
    ]) {
      await page.goto(local('docs/' + key + suffix + '.html'));
      await expect(page.locator('#guide-links [aria-current=page]')).toHaveAttribute(
        'href',
        key + suffix + '.html',
      );
      await expect(page.locator('#guide-links a:not([href^="#"])')).toHaveCount(
        require('../docs-src/navigation.json').flatMap((group) => group.pages).length,
      );
      await expect(page.locator('header a[lang]')).toHaveAttribute(
        'href',
        key + (suffix ? '' : '-es') + '.html',
      );
      await expect(page.locator('#snippet')).not.toBeEmpty();
      const demo = page.locator('.component-sample');
      if (key === 'lists') {
        for (const v of ['icon', 'horizontal', 'compact', 'bullet', 'numbered']) {
          await page.selectOption('#variant', v);
          await expect(demo.locator('.list-' + v)).toBeVisible();
          await expect(page.locator('#snippet')).toContainText('list-' + v);
        }
        await expect(demo.locator('li').first()).toHaveCSS('display', 'list-item');
      }
      if (key === 'navbar' && page.viewportSize().width <= 768) {
        const button = demo.locator('button');
        await button.press('Enter');
        await expect(demo.locator('ul')).toBeVisible();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Escape');
        await expect(button).toBeFocused();
        await expect(demo.locator('ul')).toBeHidden();
      }
      if (key === 'breadcrumbs') {
        await page.selectOption('#variant', '→');
        await expect(demo.locator('.breadcrumb-separator').first()).toHaveText('→');
      }
      if (key === 'accordion') {
        await demo.locator('button').first().press('Enter');
        await expect(demo.locator('button').first()).toHaveAttribute('aria-expanded', 'true');
      }
      if (key === 'tabs') {
        await demo.getByRole('tab').first().press('ArrowLeft');
        await expect(demo.getByRole('tab').last()).toBeFocused();
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowRight');
        await expect(demo.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
        await page.keyboard.press('End');
        await expect(demo.getByRole('tab').last()).toBeFocused();
      }
      if (key === 'modal') {
        await demo.locator('[data-cat-dialog]').click();
        await expect(demo.locator('dialog')).toBeVisible();
        await demo.locator('[data-cat-close]').click();
        await expect(demo.locator('[data-cat-dialog]')).toBeFocused();
      }
      if (key === 'tooltip') {
        await demo.locator('button').focus();
        await expect(demo.locator('[role=tooltip]')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(demo.locator('[role=tooltip]')).toBeHidden();
      }
      if (key === 'spinner') {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.selectOption('#variant', 'spinner-sm');
        await expect(demo.locator('.spinner')).toHaveCSS('animation-name', 'none');
        await page.check('#done');
        await expect(demo.locator('.spinner')).toHaveCount(0);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        key,
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
test('Guide calls to action keep readable labels in both themes and languages', async ({
  page,
}) => {
  for (const file of ['index', 'es', 'choose', 'choose-es', 'start', 'start-es']) {
    await page.goto(local('docs/' + file + '.html'));
    const link = page.locator('a.cta');
    await expect(link).toBeVisible();
    await expect(link).not.toHaveText('');
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      const colors = await link.evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.color, style.backgroundColor];
      });
      expect(contrast(colors), file + ' ' + colorScheme).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('Guide search works offline with keyboard, classes, accents and no matches', async ({
  page,
}) => {
  await page.goto(local('docs/es.html'));
  await page.keyboard.press('Control+k');
  const search = page.locator('#lookup');
  await expect(search).toBeFocused();
  await search.fill('pestanas');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#lookup-results a').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/tabs-es.html$/);
  await page.click('#find-doc');
  await search.fill('zzzzxyz');
  await expect(page.locator('#lookup-results a')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#find-doc')).toBeFocused();
  await page.click('#find-doc');
  await search.fill('.btn-primary');
  await search.press('Enter');
  await expect(page).toHaveURL(/buttons-es.html$/);
  await page.click('#find-doc');
  await search.fill('--cat-spacing-md');
  await search.press('Enter');
  await expect(page).toHaveURL(/tokens-es.html#token-cat-spacing-md$/);
});
test('Language and theme persist while explicit links stay usable', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(local('docs/index.html'));
  await page.selectOption('#doc-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.click('header a[lang]');
  await expect(page.locator('#doc-theme')).toHaveValue('light');
  await page.reload();
  await expect(page).toHaveURL(/docs\/es.html$/);
  await page.click('.doc-pager [rel=next]');
  await expect(page).toHaveURL(/choose-es.html$/);
  await page.click('.doc-pager [rel=prev]');
  await expect(page).toHaveURL(/docs\/es.html$/);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.selectOption('#doc-theme', 'dark');
  await page.reload();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 17, 32)');
  await page.selectOption('#doc-theme', 'system');
  await expect(page.locator('html')).not.toHaveAttribute('data-cat-theme', /.+/);
  await page.goto(local('docs/index.html'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
test('Guide tools work when storage is disabled', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    }),
  );
  await page.goto(local('docs/index.html'));
  await page.selectOption('#doc-theme', 'dark');
  await page.click('#find-doc');
  await expect(page.locator('#lookup')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Six utility demos update their code in English and Spanish', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    for (const [id, value] of Object.entries({
      shadows: 'cat-shadow-xl',
      motion: 'cat-animate-rise',
      opacity: 'cat-opacity-25',
      position: 'cat-bottom-0 cat-inset-inline-start-0',
      overflow: 'cat-overflow-y-scroll',
      interaction: 'cat-cursor-help',
    })) {
      await page.goto(local('docs/' + id + suffix + '.html'));
      const lab = page.locator('.utility-lab');
      await lab.locator('select').selectOption(value);
      if (id === 'motion') await lab.locator('button.btn').click();
      await expect(lab.locator('pre code')).toContainText(value);
      await expect(lab.locator('.lab-stage .' + value.split(' ')[0])).toHaveCount(1);
      await page.click('#find-doc');
      await page.fill('#lookup', value.split(' ')[0]);
      await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
        'href',
        ({ shadows: 'box-shadow', motion: 'animation' }[id] || id) +
          suffix +
          '.html#' +
          value.split(' ')[0],
      );
      await page.keyboard.press('Escape');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Every guide has a current link, fits the screen and loads without script errors', async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(page.url() + ' ' + err.message));
  for (const { pages } of require('../docs-src/navigation.json')) {
    for (const { key } of pages)
      for (const lang of ['en', 'es']) {
        const name = lang === 'en' ? key : key === 'index' ? 'es' : key + '-es';
        await page.goto(local('docs/' + name + '.html'));
        const state = await page.evaluate(() => [
          document.documentElement.lang,
          document.querySelector('#guide-links [aria-current="page"]')?.getAttribute('href'),
          document.documentElement.scrollWidth <= innerWidth,
        ]);
        expect(state, name).toEqual([lang, name + '.html', true]);
      }
  }
  expect(errors).toEqual([]);
});
test('Old foundations bookmarks open the corresponding translated topic', async ({ page }) => {
  await page.goto(local('docs/foundations-es.html') + '#spacing');
  await expect(page).toHaveURL(/spacing-es[.]html#spacing$/);
  await expect(page.locator('#spacing')).toBeVisible();
});

test('Responsive guide links, demo and class lookup', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/responsive' + suffix + '.html'));
    await page.selectOption('#rp-point', 'lg');
    await page.selectOption('#rp-class', 'cat-p-lg');
    await expect(page.locator('#rp-name')).toHaveText('lg:cat-p-lg');
    await expect(page.locator('#rp-code')).toContainText('lg:cat-flex-row');
    await page.setViewportSize({ width: 991, height: 720 });
    await expect(page.locator('#rp-sample')).toHaveCSS('flex-direction', 'column');
    await page.setViewportSize({ width: 992, height: 720 });
    await expect(page.locator('#rp-sample')).toHaveCSS('flex-direction', 'row');
    await page.click('#find-doc');
    await page.fill('#lookup', 'lg:cat-p-lg');
    await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
      'href',
      'responsive' + suffix + '.html',
    );
  }
});

test('State guide, class lookup and translated search', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/states' + suffix + '.html'));
    await page.check('#toggle-disabled');
    await expect(page.locator('#state-preview')).toBeDisabled();
    await expect(page.locator('#state-markup')).toContainText(' disabled');
    await page.selectOption('#variant-state', 'focus-visible');
    await page.selectOption('#variant-utility', 'cat-shadow-md');
    await expect(page.locator('#state-result')).toHaveText('focus-visible:cat-shadow-md');
    await page.click('#find-doc');
    await page.fill('#lookup', 'focus-visible:cat-shadow-md');
    await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
      'href',
      'states' + suffix + '.html',
    );
  }
});

test('Color guide updates example, markup and search', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/colors' + suffix + '.html'));
    for (const role of ['primary', 'secondary', 'danger', 'warning', 'success', 'info']) {
      await page.selectOption('#color-role', role);
      await expect(page.locator('#color-code')).toContainText('cat-text-on-' + role);
      const pair = await page
        .locator('#color-example')
        .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
      expect(contrast(pair)).toBeGreaterThanOrEqual(4.5);
    }
    await page.click('#find-doc');
    await page.fill('#lookup', 'cat-bg-primary');
    await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
      'href',
      'colors' + suffix + '.html#cat-bg-primary',
    );
  }
});

test('Guide uses optimized CatCSS layout and a working skip link', async ({ page }) => {
  await page.goto(local('docs/composition-es.html'));
  await expect(page.locator('header .cat-cluster')).toHaveCSS('display', 'flex');
  await expect(page.locator('.cat-container.guide-layout')).toHaveCSS(
    'display',
    page.viewportSize().width >= 960 ? 'grid' : 'flex',
  );
  await page.keyboard.press('Tab');
  await expect(page.locator('.cat-skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
});

test('Technical by default, guided preference and live snippet highlighting', async ({ page }) => {
  await page.goto(local('docs/buttons-es.html'));
  await expect(page.locator('.technical')).toBeVisible();
  await expect(page.locator('.guided')).toBeHidden();
  await page.click('[data-level=guided]');
  await expect(page.locator('.guided pre')).toContainText('<!doctype html>');
  await expect(page.locator('.guided pre')).toContainText('Guardar cambios');
  await expect(page.locator('.technical')).toBeHidden();
  await page.goto(local('docs/buttons.html'));
  await expect(page.locator('.guided')).toBeVisible();
  await page.selectOption('#variant', 'btn-secondary');
  await expect(
    page.locator('#snippet .syntax-value').filter({ hasText: 'btn-secondary' }),
  ).toHaveCount(1);
  await expect(page.locator('#snippet')).toHaveText(
    await page.locator('.button-preview button').evaluate((el) => el.outerHTML),
  );
  await page.click('[data-level=technical]');
  await page.reload();
  await expect(page.locator('.guided')).toBeHidden();
});
test('Every beginner page has an example and fits the viewport', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(local('docs/optimize.html'));
  await page.click('[data-level=guided]');
  for (const { pages } of require('../docs-src/navigation.json'))
    for (const { key } of pages)
      for (const suffix of ['', '-es']) {
        const name = key === 'index' && suffix ? 'es' : key + suffix;
        await page.goto(local('docs/' + name + '.html'));
        if (['index', 'start', 'choose'].includes(key)) {
          await expect(page.locator('.reading, .guided')).toHaveCount(0);
          continue;
        }
        const state = await page.evaluate(() => [
          document.querySelector('.guided').hidden,
          document.querySelectorAll('.guided li').length,
          document.querySelector('.guided pre').textContent.trim().length > 20,
          document.documentElement.scrollWidth <= innerWidth,
        ]);
        expect(state, name).toEqual([false, 3, true, true]);
      }
});
test('Templates link to each other without horizontal scrolling', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    for (const name of ['landing', 'pricing', 'login', 'dashboard', 'settings']) {
      await page.goto(local('examples/templates/' + name + suffix + '.html'));
      await expect(page.locator('header a[aria-current=page]')).toHaveAttribute(
        'href',
        name + suffix + '.html',
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy();
    }
    await page.selectOption('#theme', 'dark');
    await page.click('#settings button');
    await expect(page.locator('html')).toHaveAttribute('data-cat-theme', 'dark');
  }
});

test('Studio templates support a complete local demo', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(local('examples/templates/pricing-es.html'));
  await page.click('[data-cycle="1"]');
  await expect(page.locator('[data-price="15"]')).toHaveText('12 €');
  await expect(page.locator('.plans')).toContainText('144 € al año');
  await page.locator('.plans a').first().click();
  await page.selectOption('#account', 'Lucía Cruz');
  await page.click('#login button');
  await expect(page.locator('h1')).toContainText('Lucía');
  await page.click('#create');
  await page.fill('#title', 'Revisar el catálogo');
  await page.selectOption('#project', 'Orbit®');
  await page.click('#new-task button[type=submit], #new-task button:not([type])');
  const item = page.locator('.task').filter({ hasText: 'Revisar el catálogo' });
  await expect(item).toContainText('Orbit®');
  await item.locator('input').check();
  await page.selectOption('#filter', 'open');
  await expect(item).toBeHidden();
  await page.reload();
  await expect(item.locator('input')).toBeChecked();
  await page.click('#create');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  expect(errors).toEqual([]);
});
test('Intro skips level controls except for CSS optimization', async ({ page }) => {
  for (const lang of ['en', 'es']) {
    const suffix = lang === 'es' ? '-es' : '';
    await page.goto(local('docs/optimize' + suffix + '.html'));
    await page.click('[data-level=guided]');
    await expect(page.locator('#measure')).toContainText('gzip');
    for (const key of [lang === 'es' ? 'es' : 'index', 'start' + suffix, 'choose' + suffix]) {
      await page.goto(local('docs/' + key + '.html'));
      await expect(page.locator('.reading')).toHaveCount(0);
    }
    await page.goto(local('docs/templates' + suffix + '.html'));
    await expect(page.locator('.guided')).toBeVisible();
    await expect(page.locator('.nido-gallery a')).toHaveCount(5);
  }
});

test('Project patterns use native progress and keyboard controls in both languages', async ({
  page,
}) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/workspace' + suffix + '.html'));
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '75');
    await expect(page.locator('#panel .cat-avatar')).toHaveCount(2);
    const options = page.locator('#period button');
    await options.last().press('Enter');
    await expect(page.locator('#price')).toContainText('144');
    await expect(options.first()).toHaveAttribute('aria-pressed', 'false');
    await options.first().press('Space');
    await expect(page.locator('#price')).toContainText('15');
    await expect(options.last()).toHaveAttribute('aria-pressed', 'false');
    await page.goto(local('examples/templates/dashboard' + suffix + '.html'));
    await expect(page.locator('.cat-panel .cat-progress')).toHaveCount(3);
    await expect(page.locator('.cat-avatar-group').first()).toHaveCSS('display', 'flex');
    await expect(page.locator('.project.cat-panel').first()).toHaveCSS('border-radius', '20px');
  }
});

test('Header opens the local gallery without a homepage showcase', async ({ page }) => {
  for (const [home, suffix] of [
    ['index', ''],
    ['es', '-es'],
  ]) {
    await page.goto(local('docs/' + home + '.html'));
    await expect(page.locator('#in-use,main .nido-card')).toHaveCount(0);
    const link = page.locator('header .gallery-link');
    await expect(link).toHaveAttribute('href', 'templates' + suffix + '.html');
    await expect(page.locator('#find-doc')).toBeVisible();
    await expect(page.locator('#doc-theme')).toBeVisible();
    await page.locator('header .site-group summary').first().click();
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.nido-gallery a')).toHaveCount(5);
  }
});

test('Studio edits, scales, restores and exports a standalone page', async ({ page }, testInfo) => {
  const { readFileSync } = require('node:fs');
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/buttons' + suffix + '.html'));
    await page.selectOption('#variant', 'btn-secondary');
    const open = page
      .locator('.cat-code')
      .filter({ has: page.locator('#snippet') })
      .locator('.open-studio');
    await expect(page.locator('.cat-studio')).toHaveCount(0);
    await open.click();
    const editor = page.locator('#studio-code');
    const frame = page.frameLocator('.cat-studio iframe');
    await expect(editor).toHaveValue(/btn-secondary/);
    const sample =
      '<div class="cat-flex cat-flex-column md:cat-flex-row"><span>Alpha</span><span>Beta</span></div>';
    await editor.fill(sample);
    const preview = frame.locator('div.cat-flex');
    await expect(preview).toHaveText('AlphaBeta');
    for (const size of [375, 768, 1280]) {
      await page.click('[data-size="' + size + '"]');
      await expect(preview).toHaveCSS('flex-direction', size < 768 ? 'column' : 'row');
      expect(await preview.evaluate((el) => el.ownerDocument.defaultView.innerWidth)).toBe(size);
    }
    await page.selectOption('#studio-theme', 'dark');
    await expect(frame.locator('html')).toHaveAttribute('data-cat-theme', 'dark');
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await open.click();
    await expect(editor).toHaveValue(sample);
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.studioCopied = text;
          },
        },
        configurable: true,
      }),
    );
    await page.click('#studio-copy');
    expect(await page.evaluate(() => window.studioCopied)).toBe(sample);
    const pending = page.waitForEvent('download');
    await page.click('#studio-download');
    const download = await pending;
    const out = testInfo.outputPath('studio' + suffix + '.html');
    await download.saveAs(out);
    expect(readFileSync(out, 'utf8')).toContain(sample);
    await page.click('#studio-reset');
    await expect(editor).toHaveValue(/btn-secondary/);
    await page.click('#studio-close');
    await expect(page.locator('#snippet')).toContainText('btn-secondary');
    await page.goto(local(out));
    await expect(page.locator('.cat-flex')).toHaveCSS('display', 'flex');
  }
});
test('Studio runs bundled CatCSS interactions and omits custom scripts', async ({ page }) => {
  await page.goto(local('docs/accordion-es.html'));
  await page
    .locator('.cat-code')
    .filter({ has: page.locator('#snippet') })
    .locator('.open-studio')
    .click();
  const frame = page.frameLocator('.cat-studio iframe');
  const first = frame.locator('.accordion-header').first();
  await first.click();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await page.fill(
    '#studio-code',
    '<p>Preview</p><script>document.body.textContent="Changed"</script><iframe></iframe>',
  );
  await expect(frame.locator('p')).toHaveText('Preview');
  await expect(frame.locator('iframe')).toHaveCount(0);
  await expect(page.locator('.studio-status [role=status]')).toContainText('omitido');
});

test('Header Studio opens a bilingual starter without replacing snippet drafts', async ({
  page,
}) => {
  for (const [home, lang] of [
    ['es', 'es'],
    ['index', 'en'],
  ]) {
    await page.goto(local('docs/' + home + '.html'));
    const open = page.getByRole('button', { name: 'CatCSS Studio', exact: true });
    await expect(open).toBeVisible();
    await expect(page.locator('.cat-studio')).toHaveCount(0);
    await open.click();
    const frame = page.frameLocator('.cat-studio iframe');
    await expect(frame.locator('h1')).toHaveText(lang === 'es' ? '¡Hola, mundo!' : 'Hello, world!');
    await frame.locator('[data-cat-dialog=hello]').click();
    await expect(frame.locator('#hello')).toBeVisible();
    await frame.locator('#hello button').click();
    await frame.locator('[data-cat-dialog=tip]').click();
    await expect(frame.locator('#tip')).toBeVisible();
    await frame.locator('#tip button').click();
    await page.click('[data-size="375"]');
    await expect(frame.locator('.cat-flex')).toHaveCSS('flex-direction', 'column');
    await page.click('[data-size="768"]');
    await expect(frame.locator('.cat-flex')).toHaveCSS('flex-direction', 'row');
    await page.click('#studio-close');
    await expect(open).toBeFocused();
  }
  await page.goto(local('docs/buttons-es.html'));
  await page.click('.studio-launch');
  await page.fill('#studio-code', '<p>Mi prueba</p>');
  await page.click('#studio-close');
  await page.locator('.open-studio:visible').first().click();
  await expect(page.locator('#studio-code')).toHaveValue(/btn-primary/);
  await page.click('#studio-close');
  await page.click('.studio-launch');
  await expect(page.locator('#studio-code')).toHaveValue('<p>Mi prueba</p>');
  await page.click('#studio-reset');
  await expect(page.locator('#studio-code')).toHaveValue(/Hola, mundo/);
});

test('Studio class completion preserves surrounding HTML and supports keyboard navigation', async ({
  page,
}) => {
  await page.goto(local('docs/es.html'));
  await page.click('.studio-launch');
  const ed = page.locator('#studio-code'),
    list = page.locator('#studio-completion');
  async function typeAt(s) {
    await ed.fill(s.replace('|', ''));
    await ed.evaluate((e, i) => {
      e.setSelectionRange(i, i);
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }, s.indexOf('|'));
  }
  await typeAt('<div class="cat-p-md cat-bg-| cat-rounded-md"></div>');
  await expect(list).toBeVisible();
  await expect(page.locator('#studio-option-0')).toContainText('Color de fondo');
  await ed.press('ArrowDown');
  await ed.press('Enter');
  await expect(ed).toHaveValue('<div class="cat-p-md cat-bg-secondary cat-rounded-md"></div>');
  await typeAt('<div class="md:cat-flex-ro|"></div>');
  await ed.press('Tab');
  await expect(ed).toHaveValue(/md:cat-flex-row/);
  await typeAt('<div class="hover:cat-bg-pri|"></div>');
  await page.locator('#studio-option-0').click();
  await expect(ed).toHaveValue('<div class="hover:cat-bg-primary"></div>');
  await typeAt('<div class="cat-bg-|"></div>');
  await ed.press('Escape');
  await expect(list).toBeHidden();
  await expect(ed).toBeVisible();
  await ed.press('Control+Space');
  await expect(list).toBeVisible();
  for (const s of ['<p>cat-bg-|', '<p data-class="cat-bg-|">', '<!-- <p class="cat-bg-|"> -->']) {
    await typeAt(s);
    await expect(list).toBeHidden();
  }
});

test('Studio inserts components without losing the draft', async ({ page }) => {
  for (const es of [false, true]) {
    await page.goto(local(es ? 'docs/es.html' : 'docs/index.html'));
    await page.click('.studio-launch');
    const ed = page.locator('#studio-code');
    await ed.fill('<p>A</p>\n\n<p>B</p>');
    await ed.evaluate((e) => e.setSelectionRange(9, 9));
    await page.click('#studio-insert');
    const picker = page.locator('#studio-picker');
    await expect(picker.locator('.picker-grid button')).toHaveCount(14);
    await page.keyboard.press('Escape');
    await expect(ed).toBeVisible();
    await page.click('#studio-insert');
    await picker
      .locator('[data-group=basic]')
      .filter({ hasText: es ? 'Tarjeta' : 'Card' })
      .click();
    await expect(ed).toBeFocused();
    await expect(ed).toHaveValue(/^<p>A<\/p>\n<article[\s\S]*<\/article>\n<p>B<\/p>$/);
    await expect(page.frameLocator('.studio-screen iframe').locator('.card')).toContainText(
      es ? 'Revisión' : 'Design',
    );
  }
});

test('Studio filters blocks and variants and replaces only the selection', async ({ page }) => {
  await page.goto(local('docs/es.html'));
  await page.click('.studio-launch');
  const ed = page.locator('#studio-code');
  await ed.fill('antes\nX\ndespués');
  await ed.evaluate((e) => e.setSelectionRange(6, 7));
  await page.click('#studio-insert');
  const search = page.locator('#studio-picker input');
  await expect(search).toBeFocused();
  const items = page.locator('.picker-grid button:visible');
  await page.click('[data-category="variants"]');
  await expect(items).toHaveCount(3);
  await search.fill('badge-success');
  await expect(items).toHaveCount(1);
  await page.click('[data-category="sections"]');
  await expect(items).toHaveCount(0);
  await search.fill('sesion');
  await expect(items).toHaveCount(1);
  await items.first().press('Enter');
  await expect(ed).toHaveValue(/^antes\n<form[\s\S]*password[\s\S]*<\/form>\ndespués$/);
});
test('Studio saves code and theme locally and exports a project', async ({ page }, info) => {
  await page.goto(local('docs/es.html'));
  await page.click('.studio-launch');
  const ed = page.locator('#studio-code');
  await ed.fill('<button class="btn btn-primary">Diseño</button>');
  await page.click('#studio-customize');
  await page.fill('#studio-primary', '#663399');
  await page.selectOption('#studio-font', 'serif');
  await page.fill('#studio-space', '20');
  await page.fill('#studio-radius', '24');
  await page.reload();
  await page.click('.studio-launch');
  await expect(ed).toHaveValue(/Diseño/);
  const b = page.frameLocator('.studio-screen iframe').locator('button');
  await expect(b).toHaveCSS('background-color', 'rgb(102, 51, 153)');
  await expect(b).toHaveCSS('border-radius', '12px');
  const pending = page.waitForEvent('download');
  await page.click('#studio-zip');
  const d = await pending;
  const path = info.outputPath('project.zip');
  await d.saveAs(path);
  const zip = require('node:fs').readFileSync(path);
  expect(zip.readUInt32LE(0)).toBe(0x04034b50);
  for (const text of [
    'index.html',
    'LICENSE-CatCSS.txt',
    'css/theme.css',
    'css/catcss.min.css',
    'js/catcss.min.js',
    '--cat-spacing-md: 1.25rem',
    'Georgia',
    'Diseño',
  ])
    expect(zip.includes(text)).toBeTruthy();
  const fs = require('node:fs');
  const files = new Map();
  for (let i = 0; zip.readUInt32LE(i) === 0x04034b50;) {
    expect(zip.readUInt16LE(i + 8)).toBe(0);
    const end = i + 30 + zip.readUInt16LE(i + 26);
    const start = end + zip.readUInt16LE(i + 28);
    const next = start + zip.readUInt32LE(i + 18);
    files.set(zip.toString('utf8', i + 30, end), zip.subarray(start, next));
    i = next;
  }
  for (const name of [
    'index.html',
    'css/theme.css',
    'css/catcss.min.css',
    'js/catcss.min.js',
    'LICENSE-CatCSS.txt',
  ]) {
    const target = info.outputPath('offline', name);
    fs.mkdirSync(require('node:path').dirname(target), { recursive: true });
    fs.writeFileSync(target, files.get(name));
    if (name.includes('catcss.min.')) {
      const original = fs.readFileSync(
        resolve('node_modules/catcss/dist', name.split('/')[1]),
        'utf8',
      );
      expect(
        files.get(name).toString().trim() === original.replaceAll('\r\n', '\n').trim(),
      ).toBeTruthy();
    }
  }
  const offline = await page.context().newPage();
  await offline.goto(pathToFileURL(info.outputPath('offline', 'index.html')).href);
  await expect(offline.locator('button')).toHaveCSS('background-color', 'rgb(102, 51, 153)');
  await offline.close();
  await page.click('#studio-customize');
  await page.click('#studio-defaults');
  await expect(b).toHaveCSS('border-radius', '4px');
  page.once('dialog', (d) => d.accept());
  await page.click('#studio-clear');
  await page.reload();
  await page.click('.studio-launch');
  await expect(ed).toHaveValue(/Hola, mundo/);
});
test('Studio keeps editing when storage is denied', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled');
      },
    }),
  );
  await page.goto(local('docs/index.html'));
  await page.click('.studio-launch');
  await page.fill('#studio-code', '<p>Memory</p>');
  await expect(page.locator('#studio-saved')).toContainText('Memory only');
  await page.click('#studio-close');
  await page.click('.studio-launch');
  await expect(page.locator('#studio-code')).toHaveValue('<p>Memory</p>');
});

for (const suffix of ['', '-es'])
  test('Table guide ' + (suffix || 'en'), async ({ page }) => {
    await page.goto(local('docs/tables' + suffix + '.html'));
    await expect(page.locator('#snippet')).toContainText('cat-table-number');
    const region = page.locator('.cat-table-scroll');
    if (
      require('node:fs')
        .readFileSync('node_modules/catcss/dist/catcss.css', 'utf8')
        .includes('.cat-table-scroll')
    ) {
      await expect(region).toHaveCSS('overflow-x', 'auto');
      await expect(region.locator('tbody tr')).toHaveCount(3);
      await expect(region.locator('tfoot td')).toHaveText('120');
    } else {
      await expect(region).toHaveCount(0);
    }
  });

for (const suffix of ['', '-es'])
  test('Dropdown guide ' + (suffix || 'en'), async ({ page }) => {
    await page.goto(local('docs/dropdowns' + suffix + '.html'));
    await expect(page.locator('#snippet')).toContainText('cat-dropdown-group');
    const triggers = page.locator('#demo details.cat-dropdown > summary');
    if (
      !require('node:fs')
        .readFileSync('node_modules/catcss/dist/catcss.css', 'utf8')
        .includes('.cat-dropdown-panel')
    ) {
      await expect(triggers).toHaveCount(0);
      return;
    }
    await expect(triggers).toHaveCount(2);
    await triggers.first().press('ArrowDown');
    await expect(page.locator('#demo .cat-dropdown-panel a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(triggers.first()).toBeFocused();
    await triggers.last().click();
    await expect(page.locator('#demo .cat-dropdown-panel').last()).toBeInViewport();
  });

for (const suffix of ['', '-es'])
  test('Feedback guide ' + (suffix || 'en'), async ({ page }) => {
    await page.goto(local('docs/feedback' + suffix + '.html'));
    await expect(page.locator('#snippet')).toContainText('cat-skeleton');
    const run = page.locator('#try-export');
    if (
      !require('node:fs')
        .readFileSync('node_modules/catcss/dist/catcss.css', 'utf8')
        .includes('.cat-toasts')
    ) {
      await expect(run).toHaveCount(0);
      return;
    }
    await page.locator('#demo [data-cat-toast]').click();
    await page.locator('#demo .cat-toast button').click();
    await expect(page.locator('#demo .cat-toasts')).toBeEmpty();
    await run.click();
    await expect(run).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#report-preview')).toBeVisible();
    await expect(page.locator('#export-state')).toContainText('100%');
    await expect(run).toBeEnabled();
    await expect(page.locator('#report-preview')).toBeHidden();
    await expect(page.locator('#report-empty')).toBeHidden();
    const link = page.locator('#report-download');
    await expect(link).toBeVisible();
    expect(decodeURIComponent(await link.getAttribute('href'))).toContain('Forma Studio,48%');
    await expect(page.locator('#snippet')).toContainText('report.js');
    await expect(page.locator('#report-source')).toContainText('encodeURIComponent');
    await run.press('Enter');
    await expect(link).toBeHidden();
  });

for (const lang of ['en', 'es'])
  test('Nido dashboard ' + lang, async ({ page }) => {
    await page.goto(local('docs/dashboard' + (lang === 'es' ? '-es' : '') + '.html'));

    const suffix = lang === 'es' ? '-es' : '';
    const link = page.locator('#demo .nido-card');
    await expect(link.locator('img')).toHaveAttribute(
      'src',
      'assets/nido/dashboard' + suffix + '.jpg',
    );
    await link.click();
    await expect(page.locator('.project.cat-panel')).toHaveCount(3);
    await expect(page.locator('.project').first()).toContainText('Costa Brava');
    await expect(page.locator('#task-pages')).toBeHidden();
    await page.locator('#create').click();
    await page.locator('#title').fill('Nido review');
    await page.locator('#new-task button:not([type])').click();
    await expect(page.locator('#task-page')).toHaveText('1 / 2');
    await page.locator('#task-next').click();
    await expect(page.locator('#rows .task:visible')).toHaveCount(1);
    await page.selectOption('#filter', 'open');
    await expect(page.locator('#task-pages')).toBeHidden();
    await expect(page.getByText('Nido review')).toBeVisible();
    const theme = page.locator('#theme-switch');
    const previous = await theme.getAttribute('aria-pressed');
    await theme.click();
    await expect(theme).not.toHaveAttribute('aria-pressed', previous);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.goto(local('dist/nido-' + lang + '.html'));
    await expect(page.locator('#create')).toBeVisible();
    await expect(page.getByText('Nido review')).toBeVisible();
  });

for (const es of [false, true])
  test('Visible active example and named close buttons ' + (es ? 'es' : 'en'), async ({ page }) => {
    await page.goto(local('examples/playground/' + (es ? 'es' : 'index') + '.html') + '#modal');
    const active = page.locator('#menu [aria-current=page]');
    await expect(active).toHaveAttribute('href', '#modal');
    if (page.viewportSize().width < 500) await expect(active).toBeInViewport({ ratio: 1 });
    await page.goto(local('docs/alerts' + (es ? '-es' : '') + '.html'));
    await page.check('#dismiss');
    const alert = page.getByRole('button', {
      name: es ? 'Cerrar alerta' : 'Close alert',
      exact: true,
    });
    await expect(alert.locator('[aria-hidden=true]')).toHaveText('×');
    await alert.press('Enter');
    await expect(page.locator('#restore')).toBeFocused();
    await page.click('#find-doc');
    const close = page.getByRole('button', {
      name: es ? 'Cerrar búsqueda' : 'Close search',
      exact: true,
    });
    await expect(close.locator('[aria-hidden=true]')).toHaveText('×');
    await close.press('Space');
    await expect(page.locator('#find-doc')).toBeFocused();
  });
