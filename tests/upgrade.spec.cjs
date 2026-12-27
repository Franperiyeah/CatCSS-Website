const { test, expect } = require('@playwright/test');
for (const lang of ['en', 'es'])
  test('2.2 panels and keyboard ' + lang, async ({ page }) => {
    const open = (key) => page.goto('/docs/' + key + (lang === 'es' ? '-es' : '') + '.html');
    await open('queries');
    const range = page.locator('[data-width22]').first();
    for (const [width, count] of [
      [23, 1],
      [24, 2],
      [39, 2],
      [40, 3],
      [55, 3],
      [56, 4],
    ]) {
      await range.evaluate((e, w) => {
        e.value = w;
        e.dispatchEvent(new Event('input'));
      }, width);
      expect(
        await page
          .locator('[data-lab22] .cat-grid')
          .first()
          .evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length),
      ).toBe(count);
    }
    await open('drawer');
    await page.locator('[data-open22]').click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-open22]')).toBeFocused();
    await open('tabs');
    for (const parent of ['[data-example="tabs"]', '[data-lab22]']) {
      const buttons = page.locator(parent + ' [role="tab"]');
      await buttons.first().press('ArrowRight');
      await expect(buttons.nth(1)).toHaveAttribute('aria-selected', 'true');
    }
    await open('themes');
    await page.selectOption('[data-brand22]', 'ocean');
    await expect(page.locator('#v22 pre code')).toContainText('data-cat-brand="ocean"');
  });
