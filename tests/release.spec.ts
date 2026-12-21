import { test, expect } from '@playwright/test';
test('Load the search index only on demand and retry after a network error', async ({ page }) => {
  let requests = 0;
  await page.route('**/docs/search-index.js', async (route) => {
    requests++;
    if (requests === 1) await route.abort();
    else await route.continue();
  });
  await page.goto('/es/');
  expect(requests).toBe(0);
  await page.click('#find-doc');
  await expect(page.locator('#lookup-count')).toContainText('no disponible');
  await page.keyboard.press('Escape');
  await page.click('#find-doc');
  await expect(page.locator('#lookup')).toBeFocused();
  await page.fill('#lookup', 'botones');
  await expect(page.locator('#lookup-results a').first()).toHaveAttribute(
    'href',
    /buttons-es.html$/,
  );
  await page.keyboard.press('Escape');
  await page.click('#find-doc');
  await expect(page.locator('#lookup')).toBeFocused();
  expect(requests).toBe(2);
});
test('Missing guide URLs return the bilingual 404', async ({ page }) => {
  const response = await page.goto('/docs/not-a-guide');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('Página no encontrada');
});
