import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const es of [false, true])
  test('About navigation ' + (es ? 'ES' : 'EN'), async ({ page }) => {
    const prefix = es ? '/es/' : '/';
    await page.goto(prefix);
    if (await page.locator('#menu').isVisible()) await page.click('#menu');
    const about = page.locator('[data-section=about] summary');
    await about.press('ArrowDown');
    await expect(page.locator('[data-section=about] a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(about).toBeFocused();
    await about.click();
    await page.click('[data-section=about] a[href$="/team/"]');
    await expect(page.locator('.profile h2')).toHaveText('Fran Santaclara');
    await expect
      .poll(() => page.locator('.profile img').evaluate((e: HTMLImageElement) => e.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.locator('.social a')).toHaveCount(3);
    await page.click('header a[lang]');
    expect(new URL(page.url()).pathname).toBe((es ? '/' : '/es/') + 'about/team/');
    for (const slug of ['team', 'faq', 'community', 'releases', 'conduct', 'privacy']) {
      await page.goto(prefix + 'about/' + slug + '/');
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (slug === 'team' || slug === 'faq') {
        for (const theme of ['light', 'dark']) {
          await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
          const report = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze();
          expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
        }
      }
    }
    await page.goto(es ? '/docs/es.html' : '/docs/index.html');
    await page.locator('.site-group:has(a[href$="/team/"]) summary').click();
    await page.click('header a[href$="/team/"]');
    expect(new URL(page.url()).pathname).toBe(prefix + 'about/team/');
  });
