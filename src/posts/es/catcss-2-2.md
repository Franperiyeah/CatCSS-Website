---
title: 'CatCSS 2.2 — De una ficha a una consola de operaciones'
summary: 'Investiga un despliegue en Argo, adapta la ficha a cada panel y mide cuánto CSS necesita con la nueva CLI.'
category: Novedades
author: CatCSS
date: 2026-12-27
tags: [CatCSS, CSS, CLI, Argo]
featured: true
draft: false
---

Ha fallado un despliegue. A otro entorno le quedan 36 minutos de vida. Tienes siete filas delante. ¿Cuál abres primero?

[Abre la demo de Argo Ephemeral](https://argo-ephemeral-demo.vercel.app/#/environments) y haz la prueba. Pulsa **Inspect** en el aviso de despliegue fallido. Puedes consultar la revisión de Git, leer las condiciones del despliegue y seguir viendo la lista de la que venías. Cierra el panel con Escape y cambia a **Timeline**. Ahora esos mismos entornos te cuentan qué plazo vence primero.

Ese salto entre repasar una lista e investigar un caso concreto explica por qué hemos creado CatCSS 2.2. Una misma ficha puede aparecer en un panel amplio, en un lateral estrecho y en un informe impreso. **Ahora puedes escribir el HTML una vez y dejar que el espacio disponible decida cómo se distribuye.**

## La pista que esconde un despliegue fallido

Busca `commerce/billing-api` en los datos iniciales de la demo. Su espacio de nombres ya existe. Lo que no se ha encontrado es la revisión de Git solicitada, `release/v3`. Ver esos dos datos juntos permite descartar una hipótesis antes de abrir la terminal.

Creamos esta demo en colaboración para probar CatCSS en una consola de ingeniería de plataformas. Los datos son simulados. Filtra por espacio de nombres y ordena por tiempo restante. Fíjate en cuántas preguntas puedes resolver en unos segundos, incluso antes de entrar en el detalle.

## Una ficha, dos anchos

Un punto de ruptura de escritorio tiene un punto ciego. En un portátil, la columna central puede disponer de 50rem y el panel lateral de apenas 20rem. Ambos ven la misma ventana. Las dos columnas que encajan en el centro pueden dejar tan poco sitio en el lateral que apenas se lea el nombre de la revisión.

Guarda este ejemplo simplificado como `review.html`. Usa el mismo tipo de datos que acabas de ver en Argo. Enlaza la hoja de estilos de CatCSS 2.2 o pega el fragmento en Studio para verlo en acción.

```html
<section class="cat-query">
  <article class="cat-panel cat-grid cat-cols-1 cq-sm:cat-cols-2 cat-gap-4 cat-p-4">
    <strong>billing-api</strong>
    <code>release/v3</code>
    <span class="cat-status cat-bg-danger cat-text-on-danger">Failed</span>
    <span class="cat-tabular">08:00:00</span>
  </article>
</section>
```

`cat-query` indica qué elemento se mide. Su hijo empieza con una columna y pasa a dos al alcanzar **24rem**. Mueve la sección entera a una barra lateral y los datos vuelven a apilarse. La sección mide y el artículo responde. Si pones ambas clases en el mismo elemento, perderás ese efecto.

[Redimensiona los dos paneles por separado](/docs/queries-es.html). Prueba con 23rem y 24rem, y después con 40rem y 56rem. Los tres prefijos de contenedor ofrecen 108 variantes. Reserva los prefijos de ventana para decisiones que afectan a toda la página, como cuándo mostrar la navegación lateral.

## Investigar sin perder el contexto

Quien revisa entregas en Nido tiene una decisión parecida. ¿Puede salir hoy este trabajo? Necesita las notas de un proyecto y las fechas de los demás. Un panel lateral le permite compararlas sin tener que volver sobre sus pasos.

![Nido con los proyectos y el avance de cada entrega](/docs/assets/nido/dashboard-es.jpg)

Usa un [panel lateral](/docs/drawer-es.html) para una tarea que requiere atención, un [popover](/docs/popover-es.html) para aclarar una duda breve o un [desplegable](/docs/disclosure-es.html) para detalles que conviene mantener en la página. Abre el diálogo nativo con `showModal()`. Ponle un título visible y una acción para cerrarlo. Prueba Escape y comprueba que el foco vuelve al control que lo abrió.

Para un filtro como «Fallidos», un [chip](/docs/chip-es.html) permite mostrar la selección. Tu aplicación actualiza `aria-pressed` y filtra los registros. En un proceso de entrega, los [pasos](/docs/steps-es.html) señalan la etapa actual con `aria-current="step"`. La diferencia importa cuando falla una petición. Avanza el indicador solo cuando la operación termine bien.

## Un tema puede pertenecer a un solo panel

Imagina que quieres previsualizar el portal de un cliente desde tu consola de administración oscura. Añade `data-cat-theme="light"` y `data-cat-brand="ocean"` a la vista previa. Las herramientas que la rodean conservan su aspecto. [Prueba las seis paletas](/docs/themes-es.html) y fíjate en el enlace, el campo de texto y la acción principal. El color de marca tiene que funcionar en los tres.

También puedes adoptar la versión 2.2 pantalla a pantalla. Envuelve los formularios existentes en un contenedor con `data-cat-forms="explicit"` y aplica `cat-form` a los que quieras actualizar. Si tu aplicación ya selecciona una pestaña a partir de la URL, las [pestañas manuales](/docs/tabs-es.html) permiten que ese mismo código gestione la selección, el foco y el panel visible. Así, al pulsar Atrás, la pantalla sigue a la URL.

## ¿Cuánto pesa esa ficha?

La hoja de estilos completa y minificada de la versión 2.2.0 ocupa **24.779 bytes con gzip**. Puedes usarla directamente. Para una página pequeña cuyos componentes ya conoces, la nueva CLI ofrece otra opción. Esta medición se puede reproducir con el fragmento anterior.

```sh
npm install --save-exact catcss@2.2.0
npx catcss build review.html --out dist/all.css
npx catcss build review.html --components dashboard,workspace --out dist/review.css
```

Ambas compilaciones detectaron las mismas nueve utilidades. La primera conservó todos los módulos de componentes y ocupó **10.121 bytes** con gzip. La segunda conservó `dashboard` para el estado y `workspace` para el panel. Ocupó **4.759 bytes**. En este ejemplo concreto, la diferencia entre las dos compilaciones optimizadas es del **53 %**.

Antes de publicar hay un detalle importante. El ejemplo siempre muestra «Failed». Tu aplicación quizá muestre «Active» al recibir una respuesta. Si construyes las clases dinámicamente, declara los valores posibles en `keep`. Usa `npx catcss watch` mientras editas y [consulta la guía de compilación](/docs/optimize-es.html) para combinar variantes como `md:hover:cat-bg-primary`.

## Pruébalo en tu pantalla más exigente

Elige una ficha que tu equipo consulte a diario. Colócala en una columna ancha y en un panel estrecho. Prueba con un nombre de repositorio especialmente largo, recórrela con el teclado y abre la [vista de impresión](/docs/print-es.html). Oculta las acciones con `cat-print-hide` y mantén el resumen unido con `cat-avoid-break`. Ese pequeño experimento te dirá dónde puede aportar más la versión 2.2 a tu producto.

[Crea tu primera página](/docs/start-es.html) · [Actualiza desde 2.1](/docs/migration-es.html) · [Explora Argo](https://argo-ephemeral-demo.vercel.app/#/environments) · [Código de la versión](https://github.com/Franperiyeah/CatCSS-Open-source/tree/v2.2.0)
