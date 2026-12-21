---
title: 'Un botón, tres decisiones'
summary: 'Elige el HTML adecuado, destaca la acción principal y pruébala con el teclado.'
category: Tutoriales
author: CatCSS
date: 2026-12-20
tags: [HTML, CSS]
featured: false
draft: false
---

Un enlace y un botón pueden parecerse mucho. Para elegir entre ambos, piensa qué debería pasar cuando alguien active el control.

## Elige el elemento

Usa un enlace para ir a otra página y un botón para enviar un formulario. Si añades otro botón dentro del formulario, dale el atributo `type="button"` para evitar envíos accidentales.

```html
<div class="cat-flex cat-items-center cat-gap-md">
  <button type="submit" class="btn btn-primary">Guardar</button>
  <a href="/projects">Volver a proyectos</a>
</div>
```

## Destaca la acción principal

En este formulario la tarea principal es guardar, así que reservamos el color más intenso para esa acción. Cambia la dirección del enlace por la ruta que use tu aplicación. CatCSS se encarga del aspecto y tu formulario gestiona el envío.

## Prueba el teclado

Pulsa Tab hasta llegar al botón. Comprueba que distingues el foco. Usa la barra espaciadora para activarlo y prueba el enlace con Intro. Repite el recorrido en modo oscuro. Puedes probar más variantes en la [guía de botones](/docs/buttons-es.html).
