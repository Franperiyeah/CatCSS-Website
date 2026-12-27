---
title: 'CatCSS 2.1, from project card to dashboard'
summary: 'Try Nido, export your first report and upgrade an existing CatCSS 2.0 project.'
category: Releases
author: CatCSS
date: 2026-12-22
tags: [CatCSS, Nido, CSS]
featured: false
draft: false
---

Costa Brava is 75% complete. That fits on a card. But what is still waiting for approval, and who needs to act? To answer those questions, we built a workspace around the card.

## Try a day at Studio Alto

Open [Nido](/examples/templates/dashboard.html), create a task for Costa Brava and mark it complete. Switch the filter to Pending. The completed task disappears from the list, but the project still reads 75%. The team tracks project progress separately from the number of tasks checked off.

![Studio Alto dashboard with three active projects, tasks and weekly deliveries](/docs/assets/nido/dashboard.jpg)

Nido is a demo. It keeps tasks in your browser when local storage is available. CatCSS supplies the panels, avatars and progress bars. The illustrated covers, colors and task logic belong to the example. [Build a project card](/docs/dashboard.html) to see where the framework ends and your design begins.

## What happens while you wait?

In the [report example](/docs/feedback.html), choose **Prepare report**. The empty state gives way to a progress bar. When it finishes, download the CSV and open it to find the three projects. The wait is simulated. The file is generated locally.

For your own app, connect the progress value to the operation. If you cannot measure progress, omit the value attribute. A made-up percentage tells people less than an honest loading message.

## Upgrade from 2.0

```sh
npm install --save-exact catcss@2.1.0
```

Keep your current import paths. If you copy assets manually, replace the CSS and JavaScript together. Regenerate optimized stylesheets and check your form controls in both themes. Then try the [dropdowns](/docs/dropdowns.html) with the arrow keys and Escape, or open a [wide table](/docs/tables.html) on your phone.
