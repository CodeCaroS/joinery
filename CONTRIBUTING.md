# Contributing to joinery

joinery is a design system whose documentation is data: the registry (`registry/`) describes every element, and the code, the tests and the docs follow from it. This page is for people. Coding agents read [AGENTS.md](AGENTS.md), which says the same in fewer words. [GUIDELINES.md](GUIDELINES.md) is binding for both: its Must rules decide whether a pull request can be merged.

## Setup

You need Node.js 22 or newer and Python 3.10 or newer with Jinja2.

```sh
npm install                         # uses .npmrc (legacy-peer-deps)
npx playwright install chromium     # once, for the behavior scenarios
npm run build                       # the Python package takes its CSS from the build
pip install ./packages/python pyyaml   # Jinja2, the joinery macros and PyYAML, for the tests
npm run verify                      # everything CI runs
```

`npm run verify` rebuilds the tokens, checks the registry against the code, regenerates `docs/`, runs every test (server rendering in four integrations, behavior scenarios in Chromium, accessibility, contrast) and builds the docs site. If it changes a generated file (`docs/`, `packages/core/css/tokens.css`, `DESIGN.md` and the like), commit that file too: CI fails when they are out of date.

Smaller loops while you work:

| Command | What it does |
|---|---|
| `npm run check` | Registry and CSS checks only (sources, anatomy, tokens, anti-patterns, motion, keyboard, security) |
| `npm run docs` | Regenerates `docs/` |
| `npx vitest run --project node` | Parity, API and unit tests, no browser |
| `npx vitest run --project behavior -t "Tabs"` | The scenarios of one component, in Chromium |
| `npm run site` | Builds the docs site into `site/` |

## Adding or changing a component

1. **Issue first.** Describe what is missing and why, with sources. Labels: `element` or `infrastructure`, and a priority (`priority: high`, `priority: medium`, `priority: low`).
2. **Registry entry**: `registry/components/<id>.json`. Summary, when to use and when not to use, anatomy, `attributes` (the part that receives other attributes), props with defaults, events, the state model, accessibility notes, rules with sources from `registry/sources.json`, relations (one side only) and at least one example with its exact HTML. Components, patterns, foundations and pages may also have `aliases`: lower-case names people search for ("date picker", "snackbar") that the docs search would otherwise miss.
3. **Behavior**: `registry/components/<id>.feature` in Gherkin, with at least one keyboard scenario. Steps speak in roles and accessible names (`tests/behavior/steps.js`); add a step only when none fits.
4. **CSS**: `packages/core/css/components/<id>.css`, imported in `packages/core/css/joinery.css`. Only `.jn-` selectors, only tokens (`var(--jn-…)`), logical properties, and a `prefers-reduced-motion` branch wherever something moves. A state shown with a fill or shadow also needs a rule in `forced-colors.css`.
5. **Four implementations** with the same HTML: `packages/react/src/<Name>.jsx`, `packages/vue/src/<Name>.vue`, `packages/svelte/src/<Name>.svelte`, `packages/python/src/joinery/templates/joinery/<id>.jinja`, each exported from its `index.js`. Behavior the Jinja HTML needs goes into `packages/core/behaviors/enhance.js`; logic shared by all four goes into its own file in `packages/core/behaviors/`.
6. **CHANGELOG and version**: an entry in `CHANGELOG.md` and `npm run set-version -- x.y.z` (minor for new components and additions, see GUIDELINES section 4).
7. `npm run verify`, then open a pull request.

## Pull requests and labels

- The description says `Closes #n` for every issue it finishes.
- Fill in the checklist of the pull request template; it mirrors the definition of done in GUIDELINES.
- A pull request that is finished and has green checks gets the label `ready to merge`.

## Sources

Every rule cites a source or is marked as own assessment (an empty list). Prefer primary sources: standards (WCAG, WAI-ARIA, HTML), official docs (APG, GOV.UK Design System, MDN), research (Nielsen Norman Group, Baymard). Short videos and images are `lead` sources: they can point at an idea, but they don't prove it.
