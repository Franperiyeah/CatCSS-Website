import catcss from 'catcss/package.json' with { type: 'json' };
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const catcssVersion = catcss.version;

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

test('Stable npm install and getting started in both languages', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value;
        },
      },
    }),
  );
  for (const path of ['/', '/es/']) {
    await page.goto(path);
    await expect(page.locator('.version')).toHaveAttribute(
      'href',
      'https://www.npmjs.com/package/catcss/v/' + catcssVersion,
    );
    await page.click('.quick-install summary');
    await page.click('#install');
    await expect(page.locator('body')).toHaveAttribute(
      'data-copied',
      'npm install --save-exact catcss@' + catcssVersion,
    );
    await page.click('.install a');
    await expect(page.locator('main')).toContainText(
      'npm install --save-exact catcss@' + catcssVersion,
    );
    await expect(page.locator('main a[download]')).toHaveAttribute(
      'href',
      '../dist/catcss.min.css',
    );
  }
});

test('Customize the homepage panel and open Studio', async ({ page }) => {
  await page.goto('/es/');
  await page.locator('[data-color]').nth(1).click();
  await page.locator('#radius').fill('24');
  await page.click('#task');
  await expect(page.locator('.canvas article')).toHaveCSS('border-radius', '24px');
  for (const value of ['#5442bb', '24px', '100%'])
    await expect(page.locator('#source')).toContainText(value);
  await page.click('.open-studio');
  await expect(page.locator('dialog[open]')).toBeVisible();
  const preview = page.frameLocator('dialog iframe').locator('article');
  await expect(preview).toContainText('100%');
  await expect(preview).toHaveCSS('border-radius', '24px');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  if (await page.locator('#menu').isVisible()) {
    await page.click('#menu');
    await expect(page.locator('.studio-launch')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu')).toBeFocused();
  }
  await page.locator('[data-open-studio]').first().click();
  await expect(page.locator('dialog[open]')).toBeVisible();
});
