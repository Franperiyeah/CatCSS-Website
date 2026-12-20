import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('CatCSS loads, switches languages and remembers the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.cat-progress')).toHaveCSS('appearance', 'none');
  await expect(page.locator('.cat-panel')).toHaveCSS('border-top-style', 'solid');
  await page.click('#task');
  await expect(page.locator('#percent')).toHaveText('100%');
  await page.click('#mode');
  await page.click('a[lang]');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('#mode')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('h1')).toContainText('Fácil para empezar.');
});
for (const path of ['/', '/es/'])
  for (const colorScheme of ['light', 'dark'] as const)
    test(path + ' ' + colorScheme, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    });
