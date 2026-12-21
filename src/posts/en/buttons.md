---
title: 'One button, three decisions'
summary: 'Choose the right HTML, make the main action clear and test it with a keyboard.'
category: Tutorials
author: CatCSS
date: 2026-12-20
tags: [HTML, CSS]
featured: false
draft: false
---

A button and a link can look alike. The choice starts with what happens after someone activates the control.

## Pick the element

Use a link to navigate to another page. Use a button to submit a form. Give any other button inside that form an explicit `type="button"` so it cannot submit by accident.

```html
<div class="cat-flex cat-items-center cat-gap-md">
  <button type="submit" class="btn btn-primary">Save</button>
  <a href="/projects">Back to projects</a>
</div>
```

## Choose the main action

Give the main action the strongest visual emphasis. Here that is Save. Change the link destination to the route your application uses. CatCSS styles the controls while your form handles the submission.

## Test the keyboard

Press Tab until the button has focus. Check that you can see the focus indicator. Press Space to activate the button, then verify the link with Enter. Repeat in dark mode. Try more variants in the [button guide](/docs/buttons.html).
