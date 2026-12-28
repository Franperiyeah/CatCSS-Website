import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const prefix of ['/', '/es/']) {
  test('Learning flow ' + prefix, async ({ page }) => {
    await page.goto(prefix + 'learn/');
    await page.locator('#answers button').filter({ hasText: 'cat-p-4' }).click();
    await expect(page.locator('progress')).toHaveJSProperty('value', 0);
    for (const name of [
      'cat-panel',
      'cat-p-4',
      'cat-flex',
      'cat-justify-between',
      'cat-flex-wrap',
    ]) {
      await page.getByRole('button', { name, exact: true }).click();
    }
    await page.reload();
    await expect(page.locator('#lesson-source')).toContainText('cat-flex-wrap');
    await page.click('#restart');
    await expect(page.locator('progress')).toHaveJSProperty('value', 0);
    await page.goto(prefix + 'reference/');
    await page.fill('#class-query', 'cat-p-4');
    await expect(page.locator('#catalog li').first()).toContainText('padding');
    await page.locator('#catalog .row-actions button').last().click();
    await expect(page.locator('#catalog li').first()).toContainText(':cat-p-4');
    await page.goto(prefix + 'integrations/');
    for (let i = 0; i < 5; i++) {
      await page.locator('#stacks button').nth(i).click();
      await expect(page.locator('#stack-' + i)).toBeVisible();
      await expect(page.locator('#stack-' + i)).toContainText('cat-panel');
    }
  });
  test('Resource pages ' + prefix, async ({ page }) => {
    test.setTimeout(80000);
    for (const path of ['learn', 'integrations', 'reference', 'support', 'advanced', 'glossary']) {
      await page.goto(prefix + path + '/');
      await expect(page.locator('h1')).toBeVisible();
      for (const theme of ['light', 'dark']) {
        await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          path,
        ).toBe(true);
        const report = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();
        expect(
          report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path + theme,
        ).toEqual([]);
      }
    }
  });
}
