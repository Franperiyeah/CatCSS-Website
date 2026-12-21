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

Set `CATCSS_SITE_URL` to the public HTTPS origin in the hosting environment before running `npm run build`. The website is designed to be served from the domain root. Without this setting the homepages omit canonical URLs and social images. Configure your host to serve `/404.html` with HTTP status 404 for missing pages.

## Write a blog post

Copy a Markdown file in `src/posts/en/` and give it a unique, lowercase, hyphenated filename. Use the same filename in `src/posts/es/` for its translation. Update the title, summary, category, author, tags and ISO date in the front matter. Set `draft: true` while writing. For a live local preview of a draft, temporarily use a past date and `draft: false` in your working copy. A future date requires a fresh build after that date (UTC). Mark one post per language as featured. Use level-two headings for the article outline.

Run `npm run build` to generate both indexes, articles and RSS feeds. Configure `CATCSS_SITE_URL` for public feed links, canonical URLs and social images. Review the sample posts before deployment.
