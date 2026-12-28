import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const es of [false, true])
  test('Built with CatCSS ' + (es ? 'ES' : 'EN'), async ({ page }) => {
    const prefix = es ? '/es/' : '/';
    await page.goto(prefix);
    if (await page.locator('#menu').isVisible()) await page.click('#menu');
    await page.click('[data-section=ecosystem] summary');
    await page.click('.built-link');
    await expect(page).toHaveURL(new RegExp(prefix + 'built-with/$'));
    await expect(page.locator('.built-link')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.primary')).toHaveAttribute(
      'href',
      'https://argo-ephemeral-demo.vercel.app/#/environments',
    );
    await expect(page.locator('main a').filter({ hasText: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/Franperiyeah/argo-ephemeral-operator',
    );
    await page.locator('main .console summary').nth(1).press('Enter');
    await expect(page.locator('main .console details[open]')).toContainText('fix/session');
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await page.click('header a[lang]');
    expect(new URL(page.url()).pathname).toBe(es ? '/built-with/' : '/es/built-with/');
    await page.goto(es ? '/docs/es.html' : '/docs/index.html');
    await expect(page.locator('.guide-built')).toHaveAttribute('href', prefix + 'built-with/');
    await page.keyboard.press('Control+k');
    await page.fill('#lookup', 'argo ephemeral');
    await page.locator('#lookup-results a').first().click();
    await expect(page).toHaveURL(new RegExp(prefix + 'built-with/$'));
  });
