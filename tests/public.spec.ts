import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const lang of ['en', 'es']) {
  test('Share metadata ' + lang, async ({ page, request }) => {
    const path = lang === 'es' ? '/es/' : '/';
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      await page.title(),
    );
    const canonical = await page.evaluate(() =>
      document.querySelector('link[rel=canonical]')?.getAttribute('href'),
    );
    if (canonical) {
      expect(new URL(canonical).pathname).toBe(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        new URL('/cover-' + lang + '.png', canonical).href,
      );
    } else await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
    expect((await request.get('/cover-' + lang + '.png')).ok()).toBeTruthy();
  });
}
for (const colorScheme of ['light', 'dark'] as const)
  test('404 ' + colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/404.html');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('nav a')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(report.violations.map((v) => v.id)).toEqual([]);
    await page.click('a[href="/es/"]');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });
