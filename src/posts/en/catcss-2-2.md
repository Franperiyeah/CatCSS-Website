---
title: 'CatCSS 2.2 · From canvas to sidebar'
summary: 'Adapt a review card to its panel and ship just the modules it needs.'
category: Releases
author: CatCSS
date: 2026-12-27
tags: [CatCSS, CSS, CLI]
featured: true
draft: false
---

Costa Brava is ready for review. Move the card from the dashboard to a sidebar. The screen stays wide, yet the notes now compete with the deadline.

![Nido · Costa Brava](/docs/assets/nido/dashboard.jpg)

## Measure the panel

Put cat-query on the parent. At 24rem, cq-sm:cat-cols-2 places the deadline alongside the notes. Try both widths in [CatCSS](/docs/queries.html).

## Review without leaving the project

Keep the card visible behind a [drawer](/docs/drawer.html). Press Escape to restore focus. The CLI includes modal when you select controls.

```sh
npm install --save-exact catcss@2.2.0
npx catcss build demo.html --components controls,button,form,dashboard,workspace --out dist/site.min.css
```

[Upgrade from 2.1](/docs/migration.html) · [GitHub v2.2.0](https://github.com/Franperiyeah/CatCSS-Open-source/tree/v2.2.0)
