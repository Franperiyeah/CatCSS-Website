# CatCSS Website

Run `npm ci` and `npm run dev`. The English and Spanish homepages link to
[English guides](/docs/index.html) and [Spanish guides](/docs/es.html) on the running site.

## Editing the guides

- Edit matching topics in `docs-src/en/` and `docs-src/es/`. Navigation, guided lessons and the shared layout live in `docs-src/`.
- Run `npm run docs:build` after changing a guide or Studio source while the dev server is running. Development startup and production builds generate the pages automatically.
- Shared browser scripts and styles live in `public/docs/`. Examples and templates live in `public/examples/`. Studio sources live in `scripts/`.
- Generated HTML, the search index, Studio bundle, optimized guide CSS and distribution assets are ignored. The build reads the installed CatCSS dependency. No sibling repository is required.
- Run `npm run check` and `npm test` before committing. Tests build the site and start a temporary preview on port 4387. They use Edge on Windows and Playwright Chromium elsewhere.

Run `npm run test:a11y` for the full guide and playground audit. Review incomplete checks in `test-results/axe.json`.

## Production URL

Vercel production defaults to `https://catcss.org`. An explicit `CATCSS_SITE_URL` takes precedence. For other hosts, set `CATCSS_SITE_URL` to the public HTTPS origin in the hosting environment before running `npm run build`. The website is designed to be served from the domain root. Without this setting the homepages omit canonical URLs and social images. Configure your host to serve `/404.html` with HTTP status 404 for missing pages.

## Write a blog post

Copy a Markdown file in `src/posts/en/` and give it a unique, lowercase, hyphenated filename. Use the same filename in `src/posts/es/` for its translation. Update the title, summary, category, author, tags and ISO date in the front matter. Set `draft: true` while writing. For a live local preview of a draft, temporarily use a past date and `draft: false` in your working copy. A future date requires a fresh build after that date (UTC). Mark one post per language as featured. Use level-two headings for the article outline.

Run `npm run build` to generate both indexes, articles and RSS feeds. Configure `CATCSS_SITE_URL` for public feed links, canonical URLs and social images. Review the sample posts before deployment.

## Deployment checks

Run `npm ci`, `npm run check`, `npm test`, `npm run audit:site` and `npm run test:a11y` before the first release. The browser checks use Edge on Windows and Playwright Chromium on Linux. Run them sequentially because they rebuild the same output. The site audit checks static HTML references and fragments, except for dynamically rendered Playground fragments. It does not check external websites. Review incomplete axe checks separately.

### Vercel

Use the repository root, Node 24.x, and the settings in `vercel.json`. The build runs the npm lifecycle so generated documentation and postbuild metadata are included. Preserve .html URLs. Use `main` for production and test `develop` as a preview. Check which commit is on main before connecting a public domain. Set `CATCSS_SITE_URL` to the final HTTPS origin in Production and rebuild to enable the sitemap, canonical URLs, RSS links and social cards. Preview builds set noindex, which does not restrict access. Keep unpublished posts marked as drafts.

Before promoting a build, check both languages, /docs/buttons-es.html#access, Studio, /es/blog/rss.xml, /sitemap.xml and an unknown URL. Confirm a real 404 response. If necessary restore the previous production deployment and revert the change in Git.

## Website analytics

Enable Web Analytics for the website project in Vercel. Production builds for
`https://catcss.org` load Web Analytics and Speed Insights on top-level pages,
including the static guides and examples. The 404 page, embedded previews,
local builds and Vercel previews skip measurement. Both integrations strip query
strings and fragments from the event URL. No custom events are sent.

## Community support

The static /support/ and /es/support/ pages accept two optional public HTTPS links at build time. Set PUBLIC_CATCSS_DONATE_URL for individual donations and PUBLIC_CATCSS_SPONSOR_URL for sponsorships. Use only public profile or checkout URLs, never API keys. Rebuild and verify both languages after changing the links. Without a valid URL the corresponding action contacts Fran on Instagram. Payments are handled externally.
