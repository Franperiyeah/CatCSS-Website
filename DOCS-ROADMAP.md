# CatCSS website and documentation

Baseline 2.2.0 · 1 January 2027 · Review every four to six weeks.

## SITE-037 · What is measurable

Run `npm run docs:build` before inspecting `public/docs/catalog.json`. The catalog is generated from the installed package and the website's module metadata in `scripts/catalog.mjs`. Its schema is versioned independently of the package. Run `npm run build` before `node scripts/audit.mjs`.

- The component list counts CSS files. Several controls share a file. Selector classes include aliases, supporting selectors and state markers. A selector match does not establish a public API.
- The utility list uses the package utility index, including prefixed variants. It differs from Studio's suggestions, which also include component classes.
- The token table lists global default and explicit dark declarations as authored. Values are not computed browser styles. Local fallbacks appear in the linked component source. Media and container thresholds are separate.
- Current recipes cover contact validation, a sprint summary and an empty project list. They are client-side examples. No backend, analytics events or accounts are required.

## Component page review

Use the same anchors and examples for English and Spanish. Start with buttons, forms and cards. Compare an actual copy of each snippet in Studio and in a blank document with the published stylesheet.

1. State the task, selection criteria and a case for using a different pattern.
2. Provide minimal markup and a live, keyboard-operable example.
3. Show supported sizes, variants and applicable hover, focus, active, disabled, busy, error and empty states. Distinguish application behavior from library behavior.
4. Review the generated selector and variable section against the corresponding source. Explain local fallbacks, combinations, required ancestors and aliases.
5. Check native semantics, names, focus order and restoration, announcements, contrast and reduced motion. Verify with a keyboard and a screen reader in addition to axe.
6. Explain initialization, event ownership and teardown where applicable. Add a realistic workflow and one common mistake.
7. Test both languages, narrow and wide layouts, both themes, search, deep links, copying and Studio. Link the exact package version.

## Next reviews

- Phase 1. Audit individual controls within grouped CSS modules. Complete the review above for each public component and add missing dedicated guides. Expand class search with variant-level results. Track completed guides against a reviewed public component list.
- Phase 2. Add registration, onboarding, pricing, settings, filtered lists and recovery flows. Document integration projects tested in Astro, Vue, React and Laravel. Add accessible interaction checklists and migration examples.
- Phase 3. Version major releases, document translation contributions and evaluate sharing the catalog with Studio and external tooling. Expand real case studies and publish a reviewed product roadmap.

At each review record the package version, tested examples, unresolved issues and observations from newcomers. Time a first successful component and check whether search returns the right guide. Do not infer completion or adoption from page counts.
