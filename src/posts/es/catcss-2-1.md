---
title: 'CatCSS 2.1, de la tarjeta al panel de control'
summary: 'Prueba Nido, exporta tu primer informe y actualiza un proyecto de CatCSS 2.0.'
category: Novedades
author: CatCSS
date: 2026-12-22
tags: [CatCSS, Nido, CSS]
featured: false
draft: false
---

Costa Brava está al 75 %. Ese dato cabe en una tarjeta. Pero ¿qué sigue pendiente de aprobación? ¿A quién le toca actuar? Para responder a esas preguntas construimos un espacio de trabajo alrededor de la tarjeta.

## Un día en Studio Alto

Abre [Nido](/examples/templates/dashboard-es.html), crea una tarea para Costa Brava y márcala como hecha. Filtra por pendientes. La tarea desaparece de la lista, pero el proyecto sigue al 75 %. El avance de un proyecto y la cantidad de tareas tachadas se muestran por separado.

![Panel de Studio Alto con tres proyectos activos, tareas y entregas semanales](/docs/assets/nido/dashboard-es.jpg)

Nido es una demostración. Guarda las tareas en tu navegador si el almacenamiento local está disponible. CatCSS aporta los paneles, los avatares y las barras de progreso. Las portadas ilustradas, la paleta y la gestión de tareas son propias del ejemplo. [Construye una tarjeta de proyecto](/docs/dashboard-es.html) para ver cómo personalizarla.

## ¿Qué ocurre mientras esperas?

En el [ejemplo de informes](/docs/feedback-es.html), pulsa **Preparar informe**. El estado vacío deja paso a una barra de progreso. Al terminar, descarga el CSV y ábrelo para ver los tres proyectos. La espera es simulada. El archivo se genera en tu navegador.

En tu aplicación, vincula el valor de la barra al avance real de la operación. Si no puedes medirlo, omite el atributo value. Un mensaje de carga explica mejor lo que ocurre que un porcentaje inventado.

## Actualiza desde la versión 2.0

```sh
npm install --save-exact catcss@2.1.0
```

Conserva las rutas de importación. Si copias los archivos a mano, sustituye el CSS y el JavaScript juntos. Regenera las hojas optimizadas y comprueba los formularios en ambos temas. Después prueba los [desplegables](/docs/dropdowns-es.html) con las flechas y Escape o abre una [tabla ancha](/docs/tables-es.html) en el móvil.
