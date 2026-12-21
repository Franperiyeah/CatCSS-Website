---
title: 'Four 100s in Lighthouse. What did we measure?'
summary: 'What the homepage loads, what waits until you open Studio and how to repeat the test.'
author: CatCSS
date: 2026-12-21
category: Performance
tags: [Lighthouse, CSS, Astro]
featured: false
draft: false
---

In December 2026 we ran the [English homepage](/) through PageSpeed Insights. Performance, accessibility, best practices and SEO each scored **100 out of 100** in both the mobile and desktop reports.

That result belongs to one page at one point in time. It does not predict the score of a site you build with CatCSS. We have since added the results to the homepage itself.

## What loads first

Astro generates HTML at build time. You can read the introduction and follow the getting started link before the editor loads. The homepage uses the full CatCSS stylesheet. The documentation uses a separate build tailored to its examples.

The npm package and the network panel answer different questions. In CatCSS 2.0.0, the full minified CSS file measures 84,286 bytes. Compressing that file with Node’s default gzip settings gives 11,927 bytes. A browser may receive a different size after bundling or compression by the host.

## What waits for a click

The search index took up 149,847 bytes before compression in the build we checked. Search now requests it the first time someone opens the dialog. Studio also waits until someone opens the editor. This keeps both files off the initial request list, at the cost of a possible wait on first use.

To see the trade-off, open the Network panel, reload the homepage and look for the two files below. Open search, then Studio. Each file should appear when its feature opens.

- `search-index.js`
- `editor.min.js`

## Repeat the test

Paste the homepage URL into [PageSpeed Insights](https://pagespeed.web.dev/). Compare mobile and desktop separately and run each test several times. Check which element takes longest to appear and whether content moves as the page loads.

A perfect automated accessibility score still leaves work for people. Try opening the search with the keyboard, selecting a result and returning to the guide. Check focus, zoom and both themes. [Tell us where you get stuck](https://github.com/Franperiyeah/CatCSS-Website/issues).
