---
title: 'Así es CatCSS 2.0'
summary: 'Empieza con un componente, ajusta su distribución y dale tus propios colores.'
category: Novedades
author: CatCSS
date: 2026-12-21
tags: [CatCSS, CSS]
featured: false
draft: false
---

Tu aplicación ya guarda los datos. Ahora quieres mostrar un botón de envío y un enlace para volver al listado. ¿Por dónde empiezas?

## Un primer componente

Instala CatCSS con `npm install catcss` e importa `catcss/dist/catcss.min.css` en el archivo de entrada de tu proyecto. Prueba este fragmento dentro del formulario.

```html
<div class="cat-flex cat-items-center cat-gap-md">
  <button type="submit" class="btn btn-primary">Guardar</button>
  <a href="/projects">Volver a proyectos</a>
</div>
```

## Ajusta la distribución

Dos clases definen el aspecto del botón. El contenedor controla la alineación y el espacio entre las acciones. Abre el ejemplo en Studio y cambia `cat-gap-md` por `cat-gap-lg`. Verás cómo aumenta la separación sin cambiar la forma del botón.

## Dale tu estilo

Define `--cat-color-primary` en un contenedor para probar el color de tu marca en una parte de la interfaz. Comprueba el contraste del texto con el nuevo fondo en ambos temas. La [guía de temas](/docs/themes-es.html) explica cómo extender el cambio a toda la aplicación.
