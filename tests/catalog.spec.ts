import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const suffix of ['', '-es'])
  test('Catalog and recipes ' + suffix, async ({ page, request }) => {
    test.setTimeout(80000);
    const data = await (await request.get('/docs/catalog.json')).json();
    expect(data.components.length).toBeGreaterThanOrEqual(20);
    expect(data.utilities).toContain('md:cat-flex');
    expect(data.tokens['--cat-color-primary'].dark).toBeTruthy();
    for (const name of ['tokens', 'inventory', 'recipes', 'buttons', 'forms', 'cards']) {
      await page.goto('/docs/' + name + suffix + '.html');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        name,
      ).toBe(true);
      if (name === 'tokens')
        await expect(page.locator('tr[id^="token-"]')).toHaveCount(Object.keys(data.tokens).length);
      if (name === 'inventory')
        await expect(page.locator('tr[id^="module-"]')).toHaveCount(data.components.length);
      if (name === 'recipes') {
        const form = page.locator('#contact form');
        await form.locator('input').fill('ana@example.org');
        await form.locator('textarea').fill('Hello CatCSS!');
        await form.locator('button').click();
        await expect(form.locator('output')).not.toBeEmpty();
      }
      for (const theme of ['light', 'dark']) {
        await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
        const report = await new AxeBuilder({ page })
          .include('main')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();
        expect(
          report.violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)]),
          name + theme,
        ).toEqual([]);
      }
    }
    await page.goto('/docs/recipes' + suffix + '.html');
    await page.click('#sprint .open-studio');
    await expect(page.frameLocator('dialog iframe').locator('progress')).toHaveCount(2);
    await page.click('#studio-close');
    await page.click('#find-doc');
    await page.fill('#lookup', '--cat-spacing-md');
    await page.press('#lookup', 'Enter');
    await expect(page).toHaveURL(/tokens(-es)?\.html#token-cat-spacing-md$/);
  });
