---
title: 'CatCSS 2.2 — From a single card to an operations console'
summary: 'Investigate a deployment in Argo, adapt one card to two layouts and measure its CSS with the new CLI.'
category: Releases
author: CatCSS
date: 2026-12-27
tags: [CatCSS, CSS, CLI, Argo]
featured: true
draft: false
---

A deployment failed. Another environment expires in 36 minutes. Seven rows are on screen. Which one do you open first?

[Open the Argo Ephemeral demo](https://argo-ephemeral-demo.vercel.app/#/environments) and try it. Choose **Inspect** on the failed deployment. You can read the Git revision, check the reported conditions and still see the list you came from. Close the panel with Escape and switch to **Timeline**. The same environments now tell you which deadline comes next.

That shift from scanning a list to investigating one item is where CatCSS 2.2 comes in. A single record might live in a wide workspace, a narrow inspector and a printed handover. **You can write its HTML once and let the space around it decide the layout.**

## The clue inside a failed deployment

In the initial demo data, look for `commerce/billing-api`. Its deployment namespace exists. The requested Git revision, `release/v3`, could not be found. Showing both facts together rules out one line of investigation before anyone opens a terminal.

We built this demo together to explore how CatCSS holds up in a platform engineering console. The data is simulated. Try filtering by namespace and sorting by expiration. Notice how much you can learn from the first few seconds, before opening a single detail view.

## One card, two widths

A conventional desktop breakpoint has a blind spot. On a laptop, the main column might have 50rem to spare while a side panel gets 20rem. Both see the same viewport. A two-column layout that looks great in one can squeeze the revision into a few characters in the other.

Save this simplified example as `review.html`. It uses the same kind of data you saw in Argo. Link the CatCSS 2.2 stylesheet or paste the fragment into Studio to see it styled.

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

`cat-query` marks the element to measure. Its child starts with one column and switches to two at **24rem**. Move the entire section into a sidebar and it stacks again. The outer section measures, the inner article responds. Putting both classes on the same element is the easiest way to miss this effect.

[Resize the two panels independently](/docs/queries.html). Try 23rem and 24rem, then 40rem and 56rem. The three container prefixes cover 108 variants. Keep viewport prefixes for decisions about the whole page, such as when to reveal the navigation rail.

## Keep the question in view

A reviewer in Nido faces a similar decision. Can this delivery go out today? They need the notes for one project and the deadlines of the others. A side panel lets them compare the two without retracing their steps.

![Nido showing projects and delivery progress](/docs/assets/nido/dashboard.jpg)

Use a [drawer](/docs/drawer.html) for a focused task, a [popover](/docs/popover.html) for a short explanation, or a [disclosure](/docs/disclosure.html) for details that should stay in the document. For a drawer, open the native dialog with `showModal()`. Give it a visible title and a close action. Test Escape and check that focus returns to the control that opened it.

For a filter like “Failed”, a [chip](/docs/chip.html) can show the current selection. Your application updates `aria-pressed` and filters the records. For a release checklist, [steps](/docs/steps.html) mark the current stage with `aria-current="step"`. The distinction matters when a request fails. Advance the indicator only after the operation succeeds.

## A theme can belong to one panel

Imagine previewing a customer's portal inside your own dark admin console. Set `data-cat-theme="light"` and `data-cat-brand="ocean"` on the preview. The surrounding tools keep their appearance. [Try the six palettes](/docs/themes.html) and check the link, input and primary action together. A brand color has to work on all three.

You can also adopt 2.2 one screen at a time. Wrap existing forms in `data-cat-forms="explicit"` and opt in with `cat-form`. If a router already selects a tab from the URL, [manual tabs](/docs/tabs.html) let that same code manage selection, keyboard focus and the visible panel. That keeps the Back button and the screen in sync.

## What does that card cost?

The full minified stylesheet in 2.2.0 weighs **24,779 bytes with gzip**. You can use it directly. For a smaller page with a known set of components, the new CLI gives you another option. Here is a measurement you can reproduce with the fragment above.

```sh
npm install --save-exact catcss@2.2.0
npx catcss build review.html --out dist/all.css
npx catcss build review.html --components dashboard,workspace --out dist/review.css
```

Both builds detected the same nine utility names. The first kept all component modules and came to **10,121 bytes** with gzip. The second kept `dashboard` for the status and `workspace` for the panel. It came to **4,759 bytes**. That is a **53% reduction** for this one example, measured between two optimized builds.

One detail matters before shipping. Our sample always says “Failed”. Your app may also render “Active” after a request. If you assemble class names dynamically, list the possible values in `keep`. Use `npx catcss watch` while editing and [check the build guide](/docs/optimize.html) for combined variants such as `md:hover:cat-bg-primary`.

## Try it on your busiest screen

Pick a record your team opens every day. Put it in a wide column and a narrow panel. Try it with an unusually long repository name, navigate it by keyboard and open [print preview](/docs/print.html). Hide the actions with `cat-print-hide` and keep the summary together with `cat-avoid-break`. That small experiment tells you where 2.2 will make the biggest difference in your product.

[Start with your first page](/docs/start.html) · [Upgrade from 2.1](/docs/migration.html) · [Explore Argo](https://argo-ephemeral-demo.vercel.app/#/environments) · [Release source](https://github.com/Franperiyeah/CatCSS-Open-source/tree/v2.2.0)
