---
title: 'Introducing CatCSS 2.0'
summary: 'Start with a component, adjust its layout and give it your own colors.'
category: Releases
author: CatCSS
date: 2026-12-21
tags: [CatCSS, CSS]
featured: false
draft: false
---

You have a working backend and a deadline. Your form needs a clear submit button and a link back to the list. Where do you start?

## A first component

Install CatCSS with `npm install catcss` and import `catcss/dist/catcss.min.css` in your entry file. Try the following markup inside your form.

```html
<div class="cat-flex cat-items-center cat-gap-md">
  <button type="submit" class="btn btn-primary">Save</button>
  <a href="/projects">Back to projects</a>
</div>
```

## Change the layout

The button gets its appearance from two classes. The parent sets alignment and spacing. Open the example in Studio and change `cat-gap-md` to `cat-gap-lg`. Watch the distance between the controls change while the button keeps its shape.

## Make it yours

Set `--cat-color-primary` on a container to try a new brand color in one part of the interface. Check the text against the new background in both themes. The [theme guide](/docs/themes.html) explains how to extend the change to the whole app.
