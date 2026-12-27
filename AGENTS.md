# Instructions for coding agents

joinery is a design system whose documentation is data. Read it before you build UI with it, and change the data, not the generated docs.

## When you build UI with joinery

1. Read [DESIGN.md](DESIGN.md) (generated, per theme in `packages/core/design/`) and [skills/joinery/SKILL.md](skills/joinery/SKILL.md) for the component choice. Then `docs/graph.json`. It lists every foundation, component, pattern and choice with its rules, props, tokens and relations, plus all sources.
2. For a whole screen start from the closest page in `registry/pages/` (kind `page`); its code for each framework is in `docs/elements/<id>.md`. Pick components by `whenToUse` / `whenNotToUse`; between similar ones, by the choice that compares them (kind `choice`, for example a list behind a button: Menu, Select, Combobox, CommandMenu or Popover). Then follow the edges: a pattern that `constrains` a component sets rules for where and how often it appears (for example: one primary button per screen).
3. Every page has `class="jn-root"` on `<body>` (font, background, focus ring) and its content in `<main class="jn-container">`.
4. Use tokens (`var(--jn-…)`), never raw colors, sizes or durations.
5. Don't restyle components with new CSS. If something is missing, propose a registry change.

## When you change joinery

[GUIDELINES.md](GUIDELINES.md) is binding: its Must rules decide whether a PR can be merged, and its definition of done is the checklist for every PR.

1. Every change starts as an issue; the PR says `Closes #n`.
2. New or changed element: edit `registry/<kind>s/<id>.json` first. Every rule needs a source from `registry/sources.json` (or an empty list, which the docs show as "own assessment"). Prefer primary sources; video leads are marked as unverified.
3. Describe the behavior first, in Gherkin: `registry/components/<id>.feature`, with `Feature: <Name>`. Use the steps in `tests/behavior/steps.js` (they speak in roles and accessible names, never framework internals) and add a step there only when none fits. Every scenario runs in a real browser against React, Vue, Svelte and Jinja.
4. A component needs CSS in `packages/core/css/components/`, an implementation in all three framework packages (`packages/react/src/<Name>.jsx`, `packages/vue/src/<Name>.vue`, `packages/svelte/src/<Name>.svelte`), an export in each `index.js`, a Jinja macro in `packages/python/src/joinery/templates/joinery/<id>.jinja` (its behavior, if any, in `packages/core/behaviors/enhance.js`, so the scenarios pass for Jinja too), and at least one example with its expected HTML.
5. Declare a relation on one side only; the reverse and the foundation links are generated.
6. Run `npm run verify`. It rebuilds tokens and docs, checks the registry against the code and runs the tests. Commit the regenerated `docs/` and `packages/core/css/tokens.css`.
7. Before you commit or open a PR, have the `critic` subagent (`.claude/agents/critic.md`, Claude Code) review the diff, and fix what it finds or say why not. The `explorer` subagent finds files and returns `file:line` only.

## Taste

Black and white with one accent that means one thing. No tinted backgrounds (beige, cream, sage), no serif display faces, no gradients or glass for decoration. Small radii. The full list of what joinery doesn't do is the [Anti-patterns](docs/elements/anti-patterns.md) foundation; the CSS side of it is checked by `npm run check`, so a new violation fails CI. The same goes for [Motion](docs/elements/motion.md) (movement with transform and opacity only, colors may fade, a reduced-motion branch in every file that moves) and [Keyboard and access](docs/elements/keyboard.md) (no div buttons, keys wherever the pointer works, no positive tabindex, alt on every image). When a design decision is open, don't take the first obvious answer.
