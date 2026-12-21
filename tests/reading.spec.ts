import { test, expect } from '@playwright/test';
test('Filter the guide index without losing the open groups', async ({ page }) => {
  await page.goto('/docs/buttons-es.html');
  const trigger = page.locator('.guide-nav button');
  if (await trigger.isVisible()) await trigger.click();
  const input = page.locator('.guide-filter');
  await input.fill('xyznope');
  await expect(page.locator('.guide-empty')).toContainText('No hay');
  await input.fill('pestanas');
  await expect(page.locator('#guide-links a:visible')).toHaveCount(1);
  await input.press('Escape');
  await expect(page.locator('#guide-links a[aria-current]')).toBeVisible();
  await input.fill('pestanas');
  await input.press('Enter');
  await expect(page).toHaveURL(/tabs-es.html$/);
});
for (const es of [false, true])
  test('Article navigation and sharing ' + es, async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (value: string) => {
            document.body.dataset.clip = value;
          },
        },
      }),
    );
    const path = '/docs/buttons' + (es ? '-es' : '') + '.html';
    await page.goto(path);
    const button = page.locator('.section-toggle');
    if (await button.isVisible()) await button.click();
    await page.locator('.guide-toc a[href="#access"]').click();
    await expect(page).toHaveURL(/#access$/);
    await expect(page.locator('#access h2')).toBeInViewport();
    await page.locator('#access .copy-section').click();
    await expect(page.locator('body')).toHaveAttribute('data-clip', page.url());
    await expect(page.locator('.reading-status')).toContainText(es ? 'copiado' : 'copied');
    await expect
      .poll(() =>
        page.locator('.reading-progress').evaluate((el) => el.getBoundingClientRect().width),
      )
      .toBeGreaterThan(0);
    await page.click('.guide-up');
    await expect(page.locator('h1')).toBeInViewport();
  });
