import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const path of ['/', '/es/', '/docs/buttons-es.html', '/404.html']) {
  test('Search CatCSS ' + path, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press('Control+k');
    const input = page.locator('#lookup');
    await expect(input).toBeFocused();
    await page.locator('.lookup-filters select').selectOption('templates');
    const results = page.locator('#lookup-results a');
    await expect(results).toHaveCount(5);
    await input.fill('dashboard');
    await expect(results).toHaveCount(1);
    const report = await new AxeBuilder({ page })
      .include('#doc-search')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    await input.press('Enter');
    await expect(page).toHaveURL(
      new RegExp('/examples/templates/dashboard' + (path.includes('es') ? '-es' : '') + '.html$'),
    );
    await page.goto(path);
    await page.click('#find-doc');
    await expect(results.first()).toHaveAttribute('href', /dashboard/);
    await page.locator('.lookup-filters button').click();
    await expect(page.locator('.lookup-filters button')).toBeHidden();
    await input.press('Escape');
    await expect(page.locator('#find-doc')).toBeFocused();
  });
}
test('Spanish shortcuts with storage disabled', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    }),
  );
  await page.goto('/es/');
  await page.keyboard.press('Meta+k');
  await page.fill('#lookup', 'pestanas');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/docs\/tabs-es.html$/);
});

test('Search prioritizes the component and opens Studio', async ({ page }) => {
  await page.goto('/es/');
  await page.click('#find-doc');
  await page.fill('#lookup', 'botones');
  await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
    'href',
    /buttons-es.html$/,
  );
  await page.fill('#lookup', 'studio');
  await page.keyboard.press('Enter');
  await expect(page.locator('#studio-code')).toHaveValue(/Hola, mundo/);
  await expect(page.locator('#doc-search')).not.toBeVisible();
});
