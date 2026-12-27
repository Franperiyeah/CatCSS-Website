const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function extraGuide(key, lang, next) {
  const t = (en, es) => (lang === 'es' ? es : en);
  const example = (id, title, technical, steps, code, preview = '') =>
    '<section id="' +
    id +
    '"><h2>' +
    title +
    '</h2><p data-explanation="technical">' +
    technical +
    '</p><div data-explanation="guided" hidden><ol>' +
    steps.map((text) => '<li>' + text + '</li>').join('') +
    '</ol></div>' +
    preview +
    '<pre tabindex="0"><code>' +
    escape(code) +
    '</code></pre></section>';
  if (key === 'grid') {
    const classes = next ? 'cat-auto-grid cat-gap-md' : 'cat-grid cat-gap-md';
    const attr = next
      ? '--cat-grid-min: 12rem'
      : 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr))';
    const cards = ['Costa Brava', 'Forma Studio', 'Orbit®']
      .map(
        (name, i) =>
          '  <article class="cat-panel cat-p-md cat-min-w-0"><strong>' +
          name +
          '</strong><p>' +
          [75, 48, 90][i] +
          '% ' +
          t('complete', 'completado') +
          '</p></article>',
      )
      .join('\n');
    const demo = '<div class="' + classes + '" style="' + attr + '">\n' + cards + '\n</div>';
    const auto = example(
      'automatic-grid',
      t(
        'A project shelf that fits its container',
        'Proyectos que se adaptan al espacio disponible',
      ),
      t(
        'Use auto-fit for a changing number of cards. The minimum shrinks inside narrow panels.',
        'Usa auto-fit si el número de tarjetas puede cambiar. El mínimo se reduce dentro de paneles estrechos.',
      ),
      [
        t(
          'Copy the example and resize the window.',
          'Copia el ejemplo y cambia el ancho de la ventana.',
        ),
        t(
          'Change 12rem to 18rem to make room for longer names.',
          'Cambia 12rem por 18rem para dejar espacio a nombres largos.',
        ),
        t(
          'Add a fourth article. It wraps when the row fills up.',
          'Añade un cuarto artículo. Pasará a la siguiente fila cuando se agote el espacio.',
        ),
      ],
      demo,
      demo,
    );
    return (
      auto +
      (next
        ? example(
            'column-spans',
            t('Control each breakpoint', 'Controla cada ancho de pantalla'),
            t(
              'Tracks use minmax(0, 1fr). Keep spans within the active column count to avoid implicit tracks.',
              'Las columnas usan minmax(0, 1fr). Evita que el número de columnas que ocupa un elemento supere el total disponible.',
            ),
            [
              t('Start with one column.', 'Empieza con una columna.'),
              t(
                'At 768px the summary takes two of three columns.',
                'Desde 768px el resumen ocupa dos de tres columnas.',
              ),
            ],
            '<div class="cat-grid cat-cols-1 md:cat-cols-3 cat-gap-md">\n  <div class="md:cat-span-2">' +
              t('Overview', 'Resumen') +
              '</div>\n  <aside>' +
              t('Tasks', 'Tareas') +
              '</aside>\n</div>',
          )
        : '')
    );
  }
  if (!next) return '';
  if (key === 'flex')
    return example(
      'toolbar',
      t('A toolbar that wraps', 'Una barra que se adapta'),
      t(
        'Use flex-wrap for narrow containers and ms-auto for the remaining inline space.',
        'Combina flex-wrap en contenedores estrechos con ms-auto para ocupar el espacio libre al inicio del eje horizontal.',
      ),
      [
        t('Group the heading and button.', 'Agrupa el título y el botón.'),
        t(
          'Change the heading to a longer name. The button moves to the next line if needed.',
          'Prueba un título largo. Si falta espacio, el botón baja de línea.',
        ),
      ],
      '<div class="cat-flex cat-flex-wrap cat-items-center cat-gap-4">\n  <strong>Nido</strong>\n  <button class="cat-btn cat-btn-primary cat-ms-auto">' +
        t('Add project', 'Añadir proyecto') +
        '</button>\n</div>',
    );
  if (key === 'spacing')
    return example(
      'numeric-scale',
      t('Spacing with a local scale', 'Espaciado con escala local'),
      t(
        'Numeric values multiply --cat-space-unit (0.25rem by default). Supported steps are 1, 2, 3, 4, 6, 8, 12 and 16. Named spacing keeps its own tokens.',
        'Los valores numéricos multiplican --cat-space-unit (0.25rem por defecto). Los pasos son 1, 2, 3, 4, 6, 8, 12 y 16. Las medidas con nombre conservan sus propios valores.',
      ),
      [
        t('Start with four units of padding.', 'Empieza con cuatro unidades de relleno.'),
        t(
          'Change the unit on the parent and compare the space around the text.',
          'Cambia la unidad en el contenedor y compara el espacio que rodea al texto.',
        ),
      ],
      '<div style="--cat-space-unit: 0.375rem">\n  <div class="cat-p-4 md:cat-p-6">Nido</div>\n</div>',
    );
  if (key === 'buttons' || key === 'cards')
    return example(
      'prefixed-classes',
      t('Use prefixed component names', 'Usa nombres con prefijo'),
      t(
        'The original card and btn classes remain supported. Native disabled prevents activation without a script.',
        'Las clases card y btn originales siguen disponibles. El atributo disabled impide activar el botón sin depender de un script.',
      ),
      [
        t(
          'Create a card and place the action inside.',
          'Crea una tarjeta y añade una acción dentro.',
        ),
        t(
          'Remove disabled when saving becomes available.',
          'Quita disabled cuando se pueda guardar.',
        ),
      ],
      '<article class="cat-card">\n  <h3 class="cat-card-header">Costa Brava</h3>\n  <button class="cat-btn cat-btn-primary" disabled>' +
        t('Save', 'Guardar') +
        '</button>\n</article>',
    );

  if (key === 'forms')
    return example(
      'explicit-forms',
      t('Protect existing forms', 'Protege formularios existentes'),
      t(
        'Set data-cat-forms on a wrapper to opt into component styles per form. Base resets and explicit utilities still apply.',
        'Usa data-cat-forms en un contenedor para activar los estilos por formulario. El reset y las utilidades siguen activos.',
      ),
      [
        t('Wrap the application in this section.', 'Envuelve la aplicación en esta sección.'),
        t(
          'Add cat-form only where you want these styles. Use cat-unstyled to exclude a single form in legacy mode.',
          'Añade cat-form solo donde quieras estos estilos. Con el modo anterior puedes excluir un formulario con cat-unstyled.',
        ),
      ],
      '<section data-cat-forms="explicit">\n  <form class="cat-form"><label>Email <input type="email"></label></form>\n</section>',
    );
  if (['accordion', 'tabs', 'navbar'].includes(key))
    return example(
      'dynamic-init',
      t('After a partial update', 'Después de insertar contenido'),
      t(
        'CatCSS.init(root) rebinds accordions, tabs and navigation inside the supplied DOM root. Existing handlers are replaced.',
        'CatCSS.init(root) vuelve a enlazar acordeones, pestañas y navegación dentro del nodo indicado. Sustituye los manejadores anteriores.',
      ),
      [
        t('Load catcss.min.js once.', 'Carga catcss.min.js una sola vez.'),
        t(
          'Insert the complete component inside a container with id results, then run this code.',
          'Inserta el componente completo en un contenedor con id results y ejecuta este código.',
        ),
      ],
      "const root = document.getElementById('results');\nif (root) window.CatCSS.init(root);",
    );
  if (key === 'responsive' || key === 'states')
    return example(
      'compound-variants',
      t('Combine width and state in the CLI', 'Combina ancho y estado con la CLI'),
      t(
        'The CLI emits combined rules on demand. Use a breakpoint followed by one supported state and utility. These combinations require a CLI build.',
        'La CLI genera estas reglas bajo demanda. Escribe el ancho, un estado y una utilidad compatible. La combinación requiere compilar con la CLI.',
      ),
      [
        t('Save the button in your template.', 'Guarda el botón en tu plantilla.'),
        t(
          'Build the CSS and use Tab at 768px or wider.',
          'Compila el CSS y usa Tab con una ventana de 768px o más.',
        ),
      ],
      '<button class="cat-btn cat-btn-primary md:focus-visible:cat-shadow-lg">' +
        t('Save', 'Guardar') +
        '</button>',
    );
  if (key === 'optimize')
    return example(
      'watch-files',
      t('Rebuild while editing', 'Recompila al editar'),
      t(
        'With a CLI-enabled CatCSS package, watch scans paths relative to the project. Quote globs and list dynamically assembled names in keep.',
        'Con un paquete que incluya la CLI, watch analiza rutas relativas al proyecto. Entrecomilla los patrones y declara las clases dinámicas en keep.',
      ),
      [
        t(
          'Open a terminal at the project root and create the configuration once.',
          'Abre la terminal en la raíz y crea la configuración una vez.',
        ),
        t(
          'Edit an HTML file in views. Link dist/site.min.css and refresh the browser. Stop with Ctrl+C.',
          'Edita un HTML en views. Enlaza dist/site.min.css y recarga el navegador. Detén el proceso con Ctrl+C.',
        ),
      ],
      'npx catcss init\nnpx catcss watch "views/**/*.{html,php}" --out dist/site.min.css',
    );
  return '';
}
