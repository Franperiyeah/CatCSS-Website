const catalog = [
  [
    'Inicio',
    'resumen',
    'Vista general',
    'Prueba los estilos de la distribución local. Cambia el tema y copia el HTML de cada ejemplo. Las clases de los componentes aún conservan los nombres originales.',
    `<article class="card">
  <header class="card-header">Fácil para empezar. Potente para crecer.</header>
  <div class="card-body">
    <p>Combina una tarjeta con utilidades de espaciado y alineación.</p>
    <div class="cat-flex cat-gap-sm cat-flex-wrap">
      <a class="btn btn-primary" href="#botones">Ver botones</a>
      <a class="btn btn-secondary" href="#grid">Explorar grid</a>
    </div>
  </div>
</article>`,
  ],
  [
    'Fundamentos',
    'colores',
    'Colores',
    'Valores calculados en este navegador. Cambia el tema para comparar.',
    '',
  ],
  [
    'Fundamentos',
    'tipografia',
    'Tipografía',
    'Compara la escala del navegador y los estilos de texto.',
    `<h2>Lee a tu ritmo</h2>
<p class="cat-text-lg cat-leading-relaxed">Un párrafo más grande con espacio entre líneas.</p>
<p class="cat-text-sm cat-text-semibold">Tiempo de lectura · 3 min</p>
<code class="cat-text-mono">--cat-font-size-lg</code>`,
  ],
  [
    'Fundamentos',
    'espaciado',
    'Espaciado',
    'Los cinco tamaños comparten los tokens del framework.',
    ['xs', 'sm', 'md', 'lg', 'xl']
      .map(
        (s) =>
          '<div class="cat-p-' +
          s +
          '" style="border:1px dashed currentColor">cat-p-' +
          s +
          '</div>',
      )
      .join('\n') +
      `
<div class="cat-flex cat-flex-wrap cat-gap-sm cat-p-md">
  <button class="btn btn-primary">Guardar</button>
  <button class="btn btn-secondary">Cancelar</button>
</div>`,
  ],
  [
    'Fundamentos',
    'bordes',
    'Bordes y radios',
    'Compara los cinco radios. Usa cat-border para añadir un borde y cat-border-0 para quitarlo.',
    `<div class="cat-flex cat-flex-wrap cat-gap-md">
  <span class="cat-border cat-rounded-none cat-p-md">cat-rounded-none</span>
  <span class="cat-border cat-rounded-sm cat-p-md">cat-rounded-sm</span>
  <span class="cat-border cat-rounded-md cat-p-md">cat-rounded-md</span>
  <span class="cat-border cat-rounded-lg cat-p-md">cat-rounded-lg</span>
  <span class="cat-border cat-rounded-full cat-p-md">cat-rounded-full</span>
</div>`,
  ],
  [
    'Fundamentos',
    'temas',
    'Temas',
    'El selector superior cambia data-cat-theme en el documento. Sistema elimina el atributo.',
    `<div class="cat-p-lg" style="background:var(--cat-color-surface)">
  Texto sobre una superficie del tema.
  <a href="#colores">Ver colores</a>
</div>`,
  ],
  [
    'Estructura',
    'grid',
    'Grid',
    'Dos columnas de 4 y 8 unidades. El borde discontinuo solo marca sus límites.',
    `<div class="grid">
  <div class="grid-col-4" style="outline:1px dashed">4 / 12</div>
  <div class="grid-col-8" style="outline:1px dashed">8 / 12</div>
</div>`,
  ],
  [
    'Estructura',
    'utilidades',
    'Utilidades',
    'Flexbox, espaciado, esquinas redondeadas y sombra media.',
    `<div class="cat-flex cat-justify-between cat-items-center cat-gap-md cat-p-md cat-rounded-md cat-shadow-md cat-transition">
  <strong>Estado del proyecto</strong>
  <span class="badge success">Activo</span>
</div>`,
  ],
  [
    'Componentes',
    'botones',
    'Botones',
    'Compara los estados normal, hover y foco. Los botones de muestra no ejecutan acciones.',
    `<div class="cat-flex cat-gap-sm cat-flex-wrap">
  <button class="btn btn-primary">Principal</button>
  <button class="btn btn-secondary">Secundario</button>
  <button class="btn" disabled>Desactivado</button>
</div>`,
  ],
  [
    'Componentes',
    'tarjetas',
    'Tarjetas',
    'Cabecera, cuerpo y pie de una tarjeta.',
    `<article class="card">
  <header class="card-header">Notas de versión</header>
  <div class="card-body">Nuevas utilidades de espaciado.</div>
  <footer class="card-footer">CatCSS 2.0</footer>
</article>`,
  ],
  [
    'Componentes',
    'formularios',
    'Formularios',
    'Prueba el foco con Tab. Este ejemplo no envía datos.',
    `<form onsubmit="return false">
  <label for="mail">Correo electrónico</label>
  <input id="mail" type="email" placeholder="nombre@ejemplo.com">
  <label for="message">Mensaje</label>
  <textarea id="message" rows="3"></textarea>
</form>`,
  ],
  [
    'Componentes',
    'avisos',
    'Alertas e insignias',
    'Comprueba el contraste en ambos temas.',
    `<div class="alert alert-success">Cambios guardados</div>
<div class="alert alert-danger">No se pudo guardar</div>
<span class="badge warning">Pendiente</span>
<span class="badge info">Información</span>`,
  ],
  [
    'Componentes',
    'listas',
    'Listas',
    'Lista compacta de tres elementos.',
    `<ul class="list list-compact">
  <li class="list-item">Core</li>
  <li class="list-item">Utilities</li>
  <li class="list-item">Components</li>
</ul>`,
  ],
  [
    'Componentes',
    'navegacion',
    'Navegación',
    'Abre el menú móvil con catcss.js. Escape devuelve el foco al botón.',
    `<nav class="navbar" aria-label="Demo">
  <strong class="navbar-logo">CatCSS</strong>
  <button type="button" class="navbar-toggle" data-cat-menu aria-controls="demo-menu" aria-expanded="false">Menú</button>
  <ul id="demo-menu" class="navbar-menu">
    <li><a class="navbar-item" href="#grid">Grid</a></li>
    <li><a class="navbar-item" href="#listas">Listas</a></li>
  </ul>
</nav>
<nav class="breadcrumb" aria-label="Ruta">
  <a class="breadcrumb-item" href="#resumen">Inicio</a>
  <span aria-current="page">Navegación</span>
</nav>`,
  ],
  [
    'Interacción',
    'acordeon',
    'Acordeón',
    'Requiere catcss.js. Comprueba aria-expanded al abrir y cerrar.',
    `<div class="accordion">
  <div class="accordion-item">
    <button class="accordion-header">¿Qué incluye Core?</button>
    <div class="accordion-content">Variables, estilos base y temas.</div>
  </div>
  <div class="accordion-item">
    <button class="accordion-header">¿Necesito JavaScript?</button>
    <div class="accordion-content">Solo para componentes interactivos.</div>
  </div>
</div>`,
  ],
  [
    'Interacción',
    'tabs',
    'Pestañas',
    'Requiere catcss.js. Usa las flechas izquierda y derecha.',
    `<div class="tabs" aria-label="Lenguajes">
  <button class="tab active">HTML</button>
  <button class="tab">CSS</button>
</div>
<div class="tab-content active">Estructura del documento</div>
<div class="tab-content">Presentación visual</div>`,
  ],
  [
    'Interacción',
    'modal',
    'Modal',
    'El ejemplo usa un diálogo nativo y los estilos de CatCSS. Pulsa Escape para cerrar.',
    `<button type="button" data-cat-dialog="demo-dialog">Abrir diálogo</button>
<dialog id="demo-dialog" aria-labelledby="modal-heading" style="padding:0;border:0">
  <div class="modal-header" id="modal-heading">Vista previa</div>
  <div class="modal-body">Este diálogo usa el navegador.</div>
  <div class="modal-footer">
    <button type="button" data-cat-close>Cerrar</button>
  </div>
</dialog>`,
  ],
  [
    'Interacción',
    'tooltip',
    'Tooltip',
    'Usa Tab para enfocar y Escape para cerrar.',
    `<button class="tooltip" aria-describedby="hint">Más información
  <span class="tooltip-text" id="hint" role="tooltip">Ayuda contextual</span>
</button>`,
  ],
  [
    'Interacción',
    'accesibilidad',
    'Accesibilidad',
    'Usa Tab para revelar el enlace. Activa movimiento reducido en tu sistema para comprobar el indicador.',
    `<a class="cat-sr-only" href="#resumen">Volver al inicio</a>
<div role="status">
  <span class="spinner" aria-hidden="true"></span>
  Cargando…
</div>`,
  ],
];

const lessons = {
  resumen: [
    'Una tarjeta agrupa contenido relacionado. Aquí los dos enlaces llevan a otros ejemplos, por eso siguen siendo enlaces aunque parezcan botones.',
    'Copia el HTML en una página con la hoja completa. Quita cat-flex-wrap y estrecha la ventana para ver por qué conviene que los enlaces puedan saltar de línea.',
  ],
  colores: [
    'Elige los colores por su función. Un fondo primario tiene un color de texto asociado, --cat-color-on-primary, que puede cambiar con el tema.',
    'Alterna entre claro y oscuro. Compara los valores bajo las muestras y conserva la pareja de texto y fondo al copiarla.',
  ],
  tipografia: [
    'Los encabezados describen la estructura del documento. En un párrafo puedes ajustar por separado el tamaño con cat-text-lg y el interlineado con cat-leading-relaxed.',
    'En tu copia, quita solo cat-leading-relaxed. Compara un párrafo de varias líneas en una ventana estrecha.',
  ],
  espaciado: [
    'El relleno deja espacio dentro de una caja. La separación distribuye espacio entre sus hijos sin añadirlo en los extremos. Las líneas discontinuas marcan los límites.',
    'Cambia cat-gap-sm por cat-gap-lg en el grupo de botones. Después cambia cat-p-md y observa el espacio que rodea al grupo.',
  ],
  bordes: [
    'El borde y el radio de las esquinas son independientes. Usa cat-rounded-full para crear una cápsula que crezca con el texto.',
    'Quita cat-border de una muestra y dale un color de fondo. Verás que las esquinas siguen redondeadas aunque desaparezca la línea.',
  ],
  temas: [
    'Deja que el sistema elija el tema hasta que la persona indique su preferencia. Un color fijo en tus estilos se mantendrá al cambiar el tema.',
    'Cambia de tema y comprueba el enlace sobre su fondo. Inspecciona el elemento html y selecciona Sistema para ver cómo desaparece el atributo data-cat-theme.',
  ],
  grid: [
    'Piensa en una fila dividida en doce partes. Si reservas cuatro para el menú y ocho para el artículo, el artículo recibe el doble de partes. El grid descuenta la separación.',
    'Cambia ambas columnas a grid-col-6 y añade cat-gap-lg al grid. Comprueba que las dos siguen cabiendo en una fila.',
  ],
  utilidades: [
    'Cada utilidad controla una decisión de diseño. Aquí cat-justify-between lleva el estado al otro extremo y cat-items-center lo centra en vertical.',
    'Escribe un nombre de proyecto más largo. Añade cat-flex-wrap para que el estado pueda pasar a otra línea si falta espacio.',
  ],
  botones: [
    'Usa un botón para una acción como guardar y un enlace para navegar. La clase btn define el aspecto base. La variante primaria destaca la acción principal.',
    'Recorre los controles con Tab. El botón desactivado se omite. Dentro de un formulario, usa type="button" en las acciones que no deban enviarlo.',
  ],
  tarjetas: [
    'Una tarjeta funciona bien cuando su contenido tiene sentido por sí solo, como una nota de versión. Separa el título, los detalles y los datos de publicación.',
    'Quita el pie si no tienes datos de publicación. Si muestras varias tarjetas, añade un encabezado del nivel adecuado dentro de cada cabecera.',
  ],
  formularios: [
    'Una etiqueta visible explica qué introducir incluso después de escribir. Su atributo for coincide con el id del campo. El placeholder muestra un ejemplo del formato.',
    'Pulsa la etiqueta de correo para enfocar el campo. Si duplicas el ejemplo, cambia tanto el id como el valor de for para evitar duplicados.',
  ],
  avisos: [
    'Un aviso explica un resultado, como un fallo al guardar. Una insignia identifica un estado, como Pendiente. Expresa el resultado con palabras para que se entienda sin color.',
    'Imagina un fallo al guardar. Reescribe el aviso para indicar qué ocurrió, si se conservaron los cambios y cómo volver a intentarlo.',
  ],
  listas: [
    'Usa una lista para elementos relacionados. Elige ul cuando el orden sea indiferente y ol cuando cambiarlo altere el significado.',
    'Convierte un elemento en un destino añadiendo un enlace dentro del li. Comprueba que puedes llegar con Tab y abrirlo con Intro.',
  ],
  navegacion: [
    'El menú principal ofrece destinos. La ruta de navegación indica dónde estás. Da un nombre distinto a cada zona para que se puedan distinguir.',
    'Estrecha la ventana y activa el menú dos veces. En el inspector, comprueba que aria-expanded refleja si los enlaces están visibles.',
  ],
  acordeon: [
    'Usa un acordeón para detalles opcionales, como respuestas a preguntas frecuentes. Mantén visibles las instrucciones imprescindibles. El script busca el panel justo después del botón.',
    'Abre la primera respuesta con Intro y después la segunda. La primera se cierra. Los demás acordeones permanecen abiertos.',
  ],
  tabs: [
    'Las pestañas sirven para alternar vistas del mismo tema. Si explicas pasos consecutivos, mantenlos juntos. El script asocia cada botón con un panel por su posición.',
    'Añade un tercer botón y un tercer panel en el mismo orden. Cada grupo funciona de forma independiente.',
  ],
  modal: [
    'Usa un diálogo para una tarea breve que requiera atención antes de volver a la página. El navegador gestiona el comportamiento modal y CatCSS da estilo al contenido.',
    'Abre el diálogo con el teclado. Pulsa Tab y después Escape. Comprueba que el foco vuelve al botón que lo abrió.',
  ],
  tooltip: [
    'Una ayuda emergente puede añadir contexto a una etiqueta clara. Mantén las instrucciones, los errores y la información esencial visibles junto al control.',
    'Pasa el puntero por el botón, retíralo y enfoca el botón con Tab. Cierra la ayuda con Escape.',
  ],
  accesibilidad: [
    'El enlace de salto ofrece un atajo para quien navega con teclado. El texto comunica el estado de carga, por eso el indicador animado se oculta a las tecnologías de asistencia.',
    'Cambia el destino del atajo por el contenido principal de tu página. Actívalo con Intro y comprueba que el siguiente Tab avanza dentro de ese contenido.',
  ],
};
