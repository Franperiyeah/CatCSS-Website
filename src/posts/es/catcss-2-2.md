---
title: 'CatCSS 2.2 · Del lienzo a la barra lateral'
summary: 'Adapta una entrega a su panel y distribuye solo los módulos que necesita.'
category: Novedades
author: CatCSS
date: 2026-12-27
tags: [CatCSS, CSS, CLI]
featured: true
draft: false
---

Costa Brava está lista para revisión. Mueve la tarjeta del panel a la barra lateral. La pantalla sigue siendo ancha, pero las notas ya compiten con la fecha de entrega.

![Nido · Costa Brava](/docs/assets/nido/dashboard.jpg)

## Mide el panel

Pon cat-query en el padre. A partir de 24rem, cq-sm:cat-cols-2 sitúa la fecha junto a las notas. Prueba ambos anchos en [CatCSS](/docs/queries-es.html).

## Revisa sin salir del proyecto

Mantén la tarjeta visible detrás de un [drawer](/docs/drawer-es.html). Pulsa Escape para recuperar el foco. La CLI incorpora modal al seleccionar controls.

```sh
npm install --save-exact catcss@2.2.0
npx catcss build demo.html --components controls,button,form,dashboard,workspace --out dist/site.min.css
```

[Actualizar desde 2.1](/docs/migration-es.html) · [GitHub v2.2.0](https://github.com/Franperiyeah/CatCSS-Open-source/tree/v2.2.0)
