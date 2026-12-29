import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const prefix of ['/', '/es/']) {
  test('Complete the course ' + prefix, async ({ page }) => {
    test.setTimeout(60000);
    await page.goto(prefix + 'learn/');
    const chapters = [
      ['cat-panel', 'cat-p-4', 'cat-flex', 'cat-justify-between', 'cat-flex-wrap'],
      ['cat-btn', 'cat-btn-primary', 'cat-flex', 'cat-gap-2', 'cat-justify-end'],
      ['cat-panel', 'cat-p-4', 'cat-auto-grid', 'cat-gap-4', 'cat-text-center'],
      ['cat-stack', 'cat-badge', 'cat-auto-grid', 'cat-gap-4', 'cat-w-full'],
    ];
    for (const [i, steps] of chapters.entries()) {
      await expect(page.locator('[data-module]').nth(i)).toHaveAttribute('aria-pressed', 'true');
      if (i === 1) {
        await page.click('#practice');
        await page.fill('#response', 'wrong');
        await page.press('#response', 'Enter');
        await expect(page.locator('.course-head progress')).toHaveJSProperty('value', 0);
        await page.click('#hint');
        await expect(page.locator('#lesson [role=status]')).toContainText('cat-b');
      }
      for (const step of steps) {
        if (i === 1) {
          await page.fill('#response', step);
          await page.press('#response', 'Enter');
        } else
          await page.locator('#answers').getByRole('button', { name: step, exact: true }).click();
        await expect(page.locator('#lesson-source')).toContainText(step);
      }
      if (i === 1) await page.click('#practice');
      if (i === 2) {
        await expect(page.locator('.live-demo > div')).toHaveCSS('display', 'grid');
        await page.click('#narrow');
        await expect(page.locator('.stage')).toHaveClass(/small/);
      }
      if (i < 3) await page.click('#continue');
    }
    await expect(page.locator('#total')).toContainText('20/20');
    await page.reload();
    await expect(page.locator('.live-demo progress.cat-w-full')).toHaveCount(2);
    await page.click('#back');
    await expect(page.locator('#total')).toContainText('19');
    await page.click('#restart');
    await expect(page.locator('#total')).toContainText('15');
    await page.click('header a[lang]');
    await expect(page).toHaveURL(/learn\/#nido$/);
    await expect(page.locator('#total')).toContainText('15');
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    }
    await page.click('#lesson .open-studio');
    await expect(page.frameLocator('dialog iframe').locator('article')).toHaveCount(2);
  });
}
