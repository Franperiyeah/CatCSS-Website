const catalog = [
  [
    'Home',
    'resumen',
    'Overview',
    'Resize the card to see the actions adapt to their container. Try a different theme and copy the HTML.',
    `<article class="card cat-query">
  <header class="card-header">Simple to start. Powerful to grow.</header>
  <div class="card-body">
    <p>Combine a card with spacing and alignment utilities.</p>
    <div class="cat-grid cat-cols-1 cq-sm:cat-cols-2 cat-gap-2">
      <a class="btn btn-primary" href="#botones">View buttons</a>
      <a class="btn btn-secondary" href="#grid">Explore grid</a>
    </div>
  </div>
</article>`,
  ],
  [
    'Foundations',
    'colores',
    'Colors',
    'Computed values in this browser. Switch themes to compare.',
    '',
  ],
  [
    'Foundations',
    'tipografia',
    'Typography',
    'Compare heading sizes and text styles.',
    `<h2>Read at your own pace</h2>
<p class="cat-text-lg cat-leading-relaxed">A larger paragraph with room between lines.</p>
<p class="cat-text-sm cat-text-semibold">Reading time · 3 min</p>
<code class="cat-text-mono">--cat-font-size-lg</code>`,
  ],
  [
    'Foundations',
    'espaciado',
    'Spacing',
    'All five sizes use the framework spacing tokens.',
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
  <button class="btn btn-primary">Save</button>
  <button class="btn btn-secondary">Cancel</button>
</div>`,
  ],
  [
    'Foundations',
    'bordes',
    'Borders and radii',
    'Compare the five corner radii. Use cat-border to add a border and cat-border-0 to remove it.',
    `<div class="cat-flex cat-flex-wrap cat-gap-md">
  <span class="cat-border cat-rounded-none cat-p-md">cat-rounded-none</span>
  <span class="cat-border cat-rounded-sm cat-p-md">cat-rounded-sm</span>
  <span class="cat-border cat-rounded-md cat-p-md">cat-rounded-md</span>
  <span class="cat-border cat-rounded-lg cat-p-md">cat-rounded-lg</span>
  <span class="cat-border cat-rounded-full cat-p-md">cat-rounded-full</span>
</div>`,
  ],
  [
    'Foundations',
    'temas',
    'Themes',
    'The menu changes data-cat-theme. System removes the attribute.',
    `<div class="cat-p-lg" style="background:var(--cat-color-surface)">
  Text on a themed surface.
  <a href="#colores">View colors</a>
</div>`,
  ],
  [
    'Layout',
    'grid',
    'Grid',
    'Two columns spanning 4 and 8 units. Dashed borders show their edges.',
    `<div class="grid">
  <div class="grid-col-4" style="outline:1px dashed">4 / 12</div>
  <div class="grid-col-8" style="outline:1px dashed">8 / 12</div>
</div>`,
  ],
  [
    'Layout',
    'utilidades',
    'Utilities',
    'Flexbox, spacing, rounded corners and a medium shadow.',
    `<div class="cat-flex cat-justify-between cat-items-center cat-gap-md cat-p-md cat-rounded-md cat-shadow-md cat-transition">
  <strong>Project status</strong>
  <span class="badge success">Active</span>
</div>`,
  ],
  [
    'Components',
    'botones',
    'Buttons',
    'Compare default, hover and focus states. These buttons are for display only.',
    `<div class="cat-flex cat-gap-sm cat-flex-wrap">
  <button class="btn btn-primary">Primary</button>
  <button class="btn btn-secondary">Secondary</button>
  <button class="btn" disabled>Disabled</button>
</div>`,
  ],
  [
    'Components',
    'tarjetas',
    'Cards',
    'Header, body and footer of a card.',
    `<article class="card">
  <header class="card-header">Release notes</header>
  <div class="card-body">New spacing utilities.</div>
  <footer class="card-footer">CatCSS 2.0</footer>
</article>`,
  ],
  [
    'Components',
    'formularios',
    'Forms',
    'Use Tab to test focus. This form sends no data.',
    `<form onsubmit="return false">
  <label for="mail">Email</label>
  <input id="mail" type="email" placeholder="name@example.com">
  <label for="message">Message</label>
  <textarea id="message" rows="3"></textarea>
</form>`,
  ],
  [
    'Components',
    'avisos',
    'Alerts and badges',
    'Check contrast in both themes.',
    `<div class="alert alert-success">Changes saved</div>
<div class="alert alert-danger">Unable to save</div>
<span class="badge warning">Pending</span>
<span class="badge info">Information</span>`,
  ],
  [
    'Components',
    'listas',
    'Lists',
    'A compact list of three items.',
    `<ul class="list list-compact">
  <li class="list-item">Core</li>
  <li class="list-item">Utilities</li>
  <li class="list-item">Components</li>
</ul>`,
  ],
  [
    'Components',
    'navegacion',
    'Navigation',
    'Open the mobile menu with catcss.js. Escape returns focus to the button.',
    `<nav class="navbar" aria-label="Demo">
  <strong class="navbar-logo">CatCSS</strong>
  <button type="button" class="navbar-toggle" data-cat-menu aria-controls="demo-menu" aria-expanded="false">Menu</button>
  <ul id="demo-menu" class="navbar-menu">
    <li><a class="navbar-item" href="#grid">Grid</a></li>
    <li><a class="navbar-item" href="#listas">Lists</a></li>
  </ul>
</nav>
<nav class="breadcrumb" aria-label="Breadcrumb">
  <a class="breadcrumb-item" href="#resumen">Home</a>
  <span aria-current="page">Navigation</span>
</nav>`,
  ],
  [
    'Interaction',
    'acordeon',
    'Accordion',
    'Requires catcss.js. Check aria-expanded when toggling.',
    `<div class="accordion">
  <div class="accordion-item">
    <button class="accordion-header">What does Core include?</button>
    <div class="accordion-content">Tokens, base styles and themes.</div>
  </div>
  <div class="accordion-item">
    <button class="accordion-header">Do I need JavaScript?</button>
    <div class="accordion-content">Only for interactive components.</div>
  </div>
</div>`,
  ],
  [
    'Interaction',
    'tabs',
    'Tabs',
    'Requires catcss.js. Use the left and right arrows.',
    `<div class="tabs" aria-label="Languages">
  <button class="tab active">HTML</button>
  <button class="tab">CSS</button>
</div>
<div class="tab-content active">Document structure</div>
<div class="tab-content">Visual styles</div>`,
  ],
  [
    'Interaction',
    'modal',
    'Modal',
    'This example uses a native dialog with CatCSS styles. Press Escape to close.',
    `<button type="button" data-cat-dialog="demo-dialog">Open dialog</button>
<dialog id="demo-dialog" aria-labelledby="modal-heading" style="padding:0;border:0">
  <div class="modal-header" id="modal-heading">Preview</div>
  <div class="modal-body">This is a native browser dialog.</div>
  <div class="modal-footer">
    <button type="button" data-cat-close>Close</button>
  </div>
</dialog>`,
  ],
  [
    'Interaction',
    'tooltip',
    'Tooltip',
    'Use Tab to focus and Escape to dismiss.',
    `<button class="tooltip" aria-describedby="hint">More information
  <span class="tooltip-text" id="hint" role="tooltip">Contextual help</span>
</button>`,
  ],
  [
    'Interaction',
    'accesibilidad',
    'Accessibility',
    'Press Tab to reveal the link. Enable reduced motion in your system to test the spinner.',
    `<a class="cat-sr-only" href="#resumen">Back to the start</a>
<div role="status">
  <span class="spinner" aria-hidden="true"></span>
  Loading…
</div>`,
  ],
];

const lessons = {
  resumen: [
    'A card groups related content. Here the two links lead to other examples, so they remain links even though they look like buttons.',
    'Copy the HTML into a page with the full stylesheet. Remove cat-flex-wrap and narrow the window to see why the links need room to wrap.',
  ],
  colores: [
    'Choose colors by purpose. A primary background has a companion text color, --cat-color-on-primary, that can change with the theme.',
    'Switch between light and dark. Compare the values under each swatch and keep the text and background together when copying a pair.',
  ],
  tipografia: [
    'Use headings to describe the document structure. Set the size and line height of a paragraph independently with cat-text-lg and cat-leading-relaxed.',
    'In your copy, remove only cat-leading-relaxed. Compare a paragraph that spans several lines at a narrow width.',
  ],
  espaciado: [
    'Padding creates space inside a box. A gap separates its children without adding space at the outer edges. The dashed lines mark the boundary of each box.',
    'Change cat-gap-sm to cat-gap-lg on the button group. Then change cat-p-md and watch the space around the whole group.',
  ],
  bordes: [
    'The border and its corner radius are independent. Use cat-rounded-full for a capsule that grows with its label.',
    'Remove cat-border from one sample and give it a background color. The corners still clip the background even without a visible line.',
  ],
  temas: [
    'Let the system choose the theme until a reader explicitly picks one. A fixed color in your own styles will stay the same when the theme changes.',
    'Switch themes and check the link against its background. Inspect the html element and select System to see the data-cat-theme attribute disappear.',
  ],
  grid: [
    'Think of a row as twelve shares. Four for a sidebar and eight for the article give the article twice as many shares. The grid accounts for the gap.',
    'Change both columns to grid-col-6 and add cat-gap-lg to the grid. Check that the columns still fit on one row.',
  ],
  utilidades: [
    'A utility changes one layout decision. Here cat-justify-between pushes the status to the opposite edge and cat-items-center aligns it vertically.',
    'Replace the project name with a longer one. Add cat-flex-wrap so the status can move to another line when space runs out.',
  ],
  botones: [
    'Use a button for an action such as saving and a link for navigation. The btn class sets the base appearance. The primary variant draws attention to the main action.',
    'Move through the controls with Tab. The disabled button is skipped. Inside a form, set type="button" on actions that should not submit it.',
  ],
  tarjetas: [
    'A card works well when its content makes sense on its own, like one release note. Keep the title, details and metadata in separate regions.',
    'Remove the footer if you have no metadata. When listing several cards, put a heading of the appropriate level inside each header.',
  ],
  formularios: [
    'A visible label explains what belongs in a field even after typing. Its for value matches the input id. The placeholder gives an example of the format.',
    'Click the email label to focus the field. If you duplicate the example, change both the id and the matching for value to keep them unique.',
  ],
  avisos: [
    'An alert explains an outcome such as a failed save. A badge labels a state such as Pending. Include the outcome in words so color is optional.',
    'Imagine a failed save. Rewrite the alert to tell the reader what happened, whether their work is safe and what they can do next.',
  ],
  listas: [
    'Use a list for related items that belong together. Choose ul when order is unimportant and ol when changing the order changes the meaning.',
    'Turn one item into a destination by adding a link inside the li. Check that you can reach it with Tab and open it with Enter.',
  ],
  navegacion: [
    'The main menu offers destinations. The breadcrumb shows where you are. Give each navigation region a distinct name so readers can tell them apart.',
    'Narrow the window and activate the menu twice. In the inspector, check that aria-expanded follows the visibility of the links.',
  ],
  acordeon: [
    'Use an accordion for optional details such as answers to common questions. Keep required instructions visible. The script looks for the panel immediately after its button.',
    'Open the first answer with Enter, then the second. The first closes. Other accordions stay open.',
  ],
  tabs: [
    'Tabs suit alternate views of the same subject. Keep sequential instructions together so readers can see every step. The script pairs each button with a panel by position.',
    'Add a third button and a third panel in the same order. Each group works independently.',
  ],
  modal: [
    'Use a dialog for a short task that needs attention before returning to the page. The browser handles the modal behavior and CatCSS styles the content.',
    'Open the dialog with the keyboard. Press Tab, then Escape, and check that focus returns to the button that opened it.',
  ],
  tooltip: [
    'A tooltip can add optional context to a clear label. Keep instructions, error messages and other essential information visible beside the control.',
    'Hover over the button, then move the pointer away and focus it using Tab. Close the hint with Escape.',
  ],
  accesibilidad: [
    'The skip link gives keyboard users a shortcut. The loading message carries the meaning of the animation, so the spinner itself is hidden from assistive technology.',
    'Replace the shortcut target with the main content of your page. Follow it with Enter and confirm the next Tab moves into that content.',
  ],
};
