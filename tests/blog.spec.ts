import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('Compact header stays visible and leaves anchors clear', async ({ page }) => {
  for (const path of ['/', '/es/', '/docs/buttons-es.html#access', '/es/blog/', '/blog/buttons/']) {
    await page.goto(path);
    if (path.includes('#'))
      await expect
        .poll(() =>
          page
            .locator('#access h2')
            .evaluate(
              (el) =>
                el.getBoundingClientRect().top >=
                document.querySelector('header')!.getBoundingClientRect().bottom,
            ),
        )
        .toBe(true);
    await page.evaluate(() => window.scrollTo(0, 600));
    const rect = await page.locator('body > header').boundingBox();
    expect(rect!.y).toBe(0);
    expect(rect!.height).toBeLessThan(62);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
  }
});
for (const es of [false, true])
  test('Blog filters, article, translation, RSS ' + es, async ({ page, request }) => {
    const base = es ? '/es/blog/' : '/blog/';
    await page.goto(base);
    await page.fill('.filters input', es ? 'boton' : 'button');
    await expect(page.locator('.entry:visible')).toHaveCount(1);
    await page.locator('.entry:visible').click();
    await expect(page).toHaveURL(new RegExp(base + 'buttons/$'));
    await page.locator('.outline a').first().click();
    await expect(page.locator('.story h2').first()).toBeInViewport();
    await page.click('header a[lang]');
    await expect(page).toHaveURL(es ? /\/blog\/buttons\/$/ : /\/es\/blog\/buttons\/$/);
    const feed = await request.get(base + 'rss.xml');
    expect(await feed.text()).toContain('<item>');
    await page.goto(base);
    await page.selectOption('.filters select', es ? 'Novedades' : 'Releases');
    await expect(page.locator('.entry:visible')).toHaveCount(3);
    await page.locator('.entry.featured').click();
    await expect(page).toHaveURL(new RegExp(base + 'catcss-2-2/$'));
    await expect(page.locator('.story')).toContainText('npm install --save-exact catcss@2.2.0');
    await page.locator('.story img').scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page.locator('.story img').evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.click('header a[lang]');
    await expect(page).toHaveURL(es ? /\/blog\/catcss-2-2\/$/ : /\/es\/blog\/catcss-2-2\/$/);
  });
for (const scheme of ['dark', 'light'] as const)
  test('Blog accessibility ' + scheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of [
      '/es/blog/',
      '/blog/catcss-2/',
      '/blog/catcss-2-2/',
      '/es/blog/catcss-2-2/',
      '/docs/buttons-es.html',
    ]) {
      await page.goto(path);
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(report.violations.map((v) => [path, v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    }
  });

test('The homepage links to the localized Lighthouse article', async ({ page }) => {
  for (const prefix of ['/', '/es/']) {
    await page.goto(prefix);
    await expect(page.locator('.evidence dd')).toHaveText(['100', '100', '100', '100']);
    await page.click('.evidence a');
    expect(new URL(page.url()).pathname).toBe(prefix + 'blog/lighthouse/');
    await expect(page.locator('.story')).toContainText('search-index.js');
    await expect(page.locator('.story')).toContainText('editor.min.js');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Community demo and release article share the Argo destination', async ({ page }) => {
  const demo = 'https://argo-ephemeral-demo.vercel.app/#/environments';
  for (const prefix of ['/', '/es/']) {
    await page.goto(prefix);
    await expect(page.locator('.showcase .argo-link')).toHaveAttribute('href', demo);
    await page.locator('.argo-feature a[href*="/blog/"]').click();
    expect(new URL(page.url()).pathname).toBe(prefix + 'blog/catcss-2-2/');
    await expect(page.locator('.story a[href*="argo-ephemeral"]').first()).toHaveAttribute(
      'href',
      demo,
    );
    await expect(page.locator('.story')).toContainText('--components dashboard,workspace');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
