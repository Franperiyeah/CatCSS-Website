import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const es of [false, true])
  test('Why CatCSS and shared footer ' + (es ? 'ES' : 'EN'), async ({ page }) => {
    const prefix = es ? '/es/' : '/';
    await page.goto(prefix);
    await expect(page.locator('#install')).toBeHidden();
    await page.click('.why-link');
    expect(new URL(page.url()).pathname).toBe(prefix + 'why/');
    await expect(page.locator('.preview-box article')).toHaveClass(/cat-panel/);
    for (const i of [0, 2]) {
      await page.locator('[data-step]').nth(i).click();
      await expect(page.locator('#why-code')).toContainText(
        i === 0 ? '<article>' : '--cat-panel-radius: 24px',
      );
    }
    await expect(page.locator('.preview-box article')).toHaveCSS('border-radius', '24px');
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await page.click('#result .open-studio');
    await expect(page.locator('#studio-code')).toHaveValue(/--cat-panel-radius: 24px/);
    await expect(page.frameLocator('dialog iframe').locator('article')).toHaveCSS(
      'border-radius',
      '24px',
    );
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await page.click('header a[lang]');
    expect(new URL(page.url()).pathname).toBe(es ? '/why/' : '/es/why/');
    for (const path of [
      prefix,
      prefix + 'blog/',
      prefix + 'built-with/',
      prefix + 'about/team/',
      es ? '/docs/es.html' : '/docs/index.html',
    ]) {
      await page.goto(path);
      await expect(page.locator('body > footer.global-foot')).toHaveCount(1);
      await expect(page.locator('.global-foot a[href$="/why/"]')).toHaveAttribute(
        'href',
        prefix + 'why/',
      );
      await expect(page.locator('header a[href$="/why/"]')).toHaveCount(1);
    }
  });
