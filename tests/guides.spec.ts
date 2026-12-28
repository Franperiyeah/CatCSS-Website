import { test, expect } from '@playwright/test';
for (const es of [false, true])
  test('Guides, examples and Studio ' + (es ? 'es' : 'en'), async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(es ? '/es/' : '/');
    await page.click('.docs-link');
    await expect(page.locator('html')).toHaveAttribute('lang', es ? 'es' : 'en');
    await expect(page.locator('#guide-links [aria-current=page]')).toHaveCount(1);
    await page.click('#find-doc');
    await expect(page.locator('#lookup')).toBeFocused();
    await page.keyboard.press('Escape');
    await page.click('.studio-launch');
    await expect(page.locator('#studio-code')).toHaveValue(es ? /Hola, mundo/ : /Hello, world/);
    await page.click('#studio-close');
    await page.locator('header .site-group summary').first().click();
    await page.click('.gallery-link');
    await expect(page.locator('main')).toBeVisible();
    await page.click('.site-home');
    await expect(page.locator('.docs-link')).toBeVisible();
    expect(errors).toEqual([]);
  });
test('All local guide and template assets resolve', async ({ page, request }) => {
  test.setTimeout(90000);
  await page.goto('/docs/index.html');
  const paths = await page
    .locator('#guide-links a')
    .evaluateAll((links) => [...new Set(links.map((a) => (a as HTMLAnchorElement).pathname))]);
  expect(paths.length).toBeGreaterThan(50);
  const checked = new Set<string>();
  await page.goto('/docs/es.html');
  const translated = await page
    .locator('#guide-links a')
    .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).pathname));
  for (const path of new Set([
    ...paths,
    ...translated,
    '/examples/playground/index.html',
    '/examples/playground/es.html',
  ])) {
    await page.goto(path);
    const urls = await page
      .locator('a[href],link[href],img[src],script[src],source[srcset]')
      .evaluateAll((nodes) =>
        nodes
          .map(
            (el) =>
              new URL(
                el.getAttribute('href') ||
                  el.getAttribute('src') ||
                  el.getAttribute('srcset') ||
                  '',
                location.href,
              ),
          )
          .filter((url) => url.origin === location.origin)
          .map((url) => url.pathname),
      );
    for (const url of urls)
      if (!checked.has(url)) {
        checked.add(url);
        expect((await request.get(url)).ok(), url).toBeTruthy();
      }
  }
});
