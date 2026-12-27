const { test, expect } = require('@playwright/test');
const { readFileSync } = require('node:fs');
const next = readFileSync('dist/dist/catcss.css', 'utf8').includes('.cat-auto-grid');
for (const lang of ['en', 'es']) {
  test('Adaptive grid and reading modes ' + lang, async ({ page }) => {
    const suffix = lang === 'es' ? '-es' : '';
    await page.goto('/docs/grid' + suffix + '.html');
    const section = page.locator('#automatic-grid');
    await expect(section.locator('article')).toHaveCount(3);
    await expect(section.locator('[data-explanation="technical"]')).toBeVisible();
    await page.locator('[data-level="guided"]').click();
    await expect(section.locator('[data-explanation="guided"]')).toBeVisible();
    await expect(section.locator('[data-explanation="technical"]')).toBeHidden();
    await expect(page.locator('#column-spans')).toHaveCount(next ? 1 : 0);
    expect(
      await section
        .locator('article')
        .first()
        .evaluate((el) => getComputedStyle(el.parentElement).display),
    ).toBe('grid');
    await page.goto('/docs/forms' + suffix + '.html');
    await expect(page.locator('#explicit-forms')).toHaveCount(next ? 1 : 0);
    if (next)
      await expect(page.locator('#explicit-forms [data-explanation="guided"]')).toBeVisible();
  });
}
