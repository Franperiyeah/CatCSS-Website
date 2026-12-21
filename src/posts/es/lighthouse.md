---
title: 'Cuatro 100 en Lighthouse. ¿Qué medimos?'
summary: 'Qué carga la portada, qué espera hasta que abres Studio y cómo repetir la prueba.'
author: CatCSS
date: 2026-12-21
category: Rendimiento
tags: [Lighthouse, CSS, Astro]
featured: false
draft: false
---

En diciembre de 2026 analizamos la [portada en inglés](/) con PageSpeed Insights. Rendimiento, accesibilidad, prácticas recomendadas y SEO obtuvieron **100 sobre 100** tanto en el informe móvil como en el de escritorio.

La medición corresponde a esa página en ese momento. Cada proyecto que construyas con CatCSS tendrá sus propios resultados. La portada también ha cambiado desde la prueba al incorporar estas cifras.

## Qué carga la portada

Astro genera el HTML al compilar la web. Puedes leer la introducción y abrir la guía de primeros pasos antes de que se descargue el editor. La portada usa la hoja completa de CatCSS. La documentación usa una compilación adaptada a sus ejemplos.

El tamaño del archivo del paquete y lo que descarga el navegador son medidas distintas. En CatCSS 2.0.0, el CSS completo minificado pesa 84.286 bytes. Al comprimirlo con la configuración predeterminada de gzip en Node obtenemos 11.927 bytes. La compilación de la web y la compresión del servidor pueden cambiar el tamaño de la descarga.

## Qué espera hasta el primer clic

El índice del buscador ocupaba 149.847 bytes antes de comprimir en la compilación que revisamos. Ahora se solicita la primera vez que abres el buscador. Studio también espera a que abras el editor. Así evitamos dos descargas iniciales, a cambio de una posible espera en el primer uso.

Puedes comprobarlo en la pestaña Red de las herramientas del navegador. Recarga la portada, busca los dos archivos siguientes y abre primero el buscador y después Studio. Cada archivo debería aparecer al abrir su función.

- `search-index.js`
- `editor.min.js`

## Repite la prueba

Introduce la dirección de la portada en [PageSpeed Insights](https://pagespeed.web.dev/). Compara móvil y escritorio por separado y repite la medición varias veces. Fíjate en qué elemento tarda más en aparecer y en si el contenido se desplaza mientras carga la página.

Incluso con la máxima puntuación automática de accesibilidad quedan comprobaciones manuales. Prueba a abrir el buscador con el teclado, elegir un resultado y volver a la guía. Revisa el foco, el zoom y ambos temas. [Cuéntanos dónde te atascas](https://github.com/Franperiyeah/CatCSS-Website/issues).
