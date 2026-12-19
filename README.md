<h1><picture><source media="(prefers-color-scheme: dark)" srcset="brand/joinery-logo-dark.svg"><img src="brand/joinery-logo.svg" alt="joinery" height="64"></picture></h1>

**Docs with live previews: [codecaros.github.io/joinery](https://codecaros.github.io/joinery/)**

A design system you can come back to: every element, every rule and every relation between elements written down as data, with the same components for **React**, **Vue** and **Svelte**.

![Gallery of all joinery components, plain theme, light](docs/screenshots/gallery-plain-light.png)

## What is in it

| Layer | Where | What |
|---|---|---|
| Tokens | [`tokens/tokens.json`](tokens/tokens.json) | Spacing, type, sizes, motion; the color meanings. Themes (colors and font, light and dark) in [`tokens/themes/`](tokens/themes/): plain, blue, contrast, csv, pencil, and your own ([THEMES.md](THEMES.md)). Built into [`tokens.css`](packages/core/css/tokens.css). |
| CSS | [`packages/core/css/`](packages/core/css/) | One stylesheet per component. All three frameworks use the same classes, so the look lives in one place. |
| Behaviors | [`packages/core/behaviors/`](packages/core/behaviors/) | Framework-free logic shared by the wrappers, e.g. the hold-to-confirm state machine, the instant theme switch, view transitions and keyboard shortcuts. |
| Components | [`packages/react`](packages/react/src/), [`packages/vue`](packages/vue/src/), [`packages/svelte`](packages/svelte/src/) | Thin wrappers that render the same HTML. |
| Registry | [`registry/`](registry/) | One JSON file per foundation, component and pattern: purpose, anatomy, props, accessibility, rules with sources, relations, examples. |
| Behavior | [`registry/components/*.feature`](registry/components/) | What each component does, in Gherkin (Given/When/Then). The same scenarios run as tests in React, Vue and Svelte. |
| Docs | [`docs/`](docs/README.md) | Generated from the registry: a page per element, the [relation map](docs/relations.md), [token tables](docs/tokens.md), [`graph.json`](docs/graph.json) for tools and agents, and a [gallery](docs/gallery.html). |

## The elements

**Foundations:** Color, Space, Radius, Typography, Sizing, Focus, Motion, Base, Anti-patterns (what joinery deliberately doesn't do, checked in CSS).
**Components:** Button, HoldButton, Mark, StatusTag, SegmentedControl, TextField, ProgressLine, Disclosure, NavRail, StatTile, Dialog.
**Patterns:** Hold to confirm, Undo instead of asking, Thumb zone, Navigation rail, One primary action, Instant feedback, Long lists.

## How relations work

Elements are linked by typed relations: *contains*, *extends*, *implements*, *alternative to*, *pairs with* and *constrains*. Each relation is declared once, on one side, with a note on when it matters. The docs add the reverse side. Links from components to foundations are not written by hand at all: they follow from the tokens a component's CSS actually uses, so they can't go stale.

Example, from [docs/elements/hold-button.md](docs/elements/hold-button.md): HoldButton *extends* Button, *implements* the pattern Hold to confirm, *is an alternative to* Dialog, *is constrained by* Thumb zone, and uses the foundations Color, Motion, Radius, Sizing, Space and Typography through the tokens its CSS uses.

## Where the rules come from

Every rule names its sources, and every source has a kind: **standard** (WCAG), **docs** (WAI-ARIA practices, MDN, Material), **lexikon** (entries in CodeCaroS/lexikon, checked against primary sources), **product** (the shipped unsaid UI) or **lead** (a short video that pointed at an idea and was not verified). A rule without a source is shown as *own assessment*. The full list is at the end of [docs/README.md](docs/README.md).

## How it stays true

`npm run verify` runs everything CI runs:

- **Registry check** ([`scripts/check-registry.mjs`](scripts/check-registry.mjs)): ids, kinds, relation targets and sources exist; every component has CSS, all three implementations, examples and a feature file; every CSS class is documented in the anatomy and every anatomy part has CSS; every token used exists; relations aren't declared twice; no CSS uses an anti-pattern (italics, all caps, negative letter spacing, gradients, serif or monospace faces, radii outside the tokens); motion stays on transform and opacity with a reduced-motion branch; the framework code has no click handlers on div or span, no pointer events without key events, no positive tabindex and no image without alt; example titles end without a period. Each check lives in the `checks` list of its foundation.
- **Parity test** ([`tests/parity.test.js`](tests/parity.test.js)): every example is rendered on the server by React, Vue and Svelte and must match the documented HTML exactly.
- **Contrast test** ([`tests/contrast.test.js`](tests/contrast.test.js)): text pairs reach 4.5:1 and component edges 3:1, in every theme and both schemes, and for themes made from any accent.
- **Behavior scenarios** ([`tests/behavior/`](tests/behavior/)): every Gherkin scenario runs in a real Chromium against the React, Vue and Svelte component, with real clicks, keys and the native dialog. Steps speak in roles and accessible names, so a scenario also checks what a screen reader gets.
- **Accessibility** ([`tests/behavior/a11y.test.js`](tests/behavior/a11y.test.js), [`forced-colors.test.js`](tests/behavior/forced-colors.test.js)): axe-core (WCAG 2.2 AA) over every example in all three frameworks and four looks, reflow at 320 px and 200% text, focus not obscured, Windows high contrast.
- **Unit test** ([`tests/hold.test.js`](tests/hold.test.js)): the hold-to-confirm state machine.
- Generated files (`docs/`, `tokens.css`) must be committed.

## Use it

Four packages on npm, all with the same version: [`@codecaros/joinery-core`](packages/core/) (tokens, CSS, behaviors) and one per framework. React and Vue ship plain JavaScript, so no JSX or `.vue` tooling is needed; Svelte ships its sources, as Svelte libraries do. Every release is published from GitHub Actions with a provenance statement ([RELEASING.md](RELEASING.md)).

```sh
npm install @codecaros/joinery-react    # or @codecaros/joinery-vue, @codecaros/joinery-svelte
pip install codecaros-joinery           # Jinja macros for FastAPI, Flask, Django (packages/python)
```

```js
import "@codecaros/joinery-core/joinery.css";
import { Button, HoldButton } from "@codecaros/joinery-react";

<Button onClick={save}>Save changes</Button>
<HoldButton onConfirm={removeAll}>Delete all</HoldButton>
```

```vue
<script setup>
import { ref } from "vue";
import "@codecaros/joinery-core/joinery.css";
import { SegmentedControl } from "@codecaros/joinery-vue";
const theme = ref("plain");
</script>
<template>
  <SegmentedControl label="Theme" v-model="theme" :options="[{ value: 'plain', label: 'plain' }, { value: 'blue', label: 'blue' }]" />
</template>
```

```svelte
<script>
  import "@codecaros/joinery-core/joinery.css";
  import { TextField, Button } from "@codecaros/joinery-svelte";
  let links = $state("");
  let busy = $state(false);
</script>
<TextField id="links" label="Links" hint="One per line." multiline bind:value={links} />
<Button loading={busy}>Add links</Button>
```

Put `class="jn-root"` on `<body>`. Set `data-theme` on `<html>` for a theme other than plain (`blue`, `contrast`, `csv`, `pencil` or your own, see [THEMES.md](THEMES.md)), and `data-scheme="light"` or `"dark"` to override the system setting.

## Work on it

```sh
npm install
npx playwright install chromium   # once, for the behavior scenarios
npm run verify      # tokens, registry check, docs, tests
open docs/gallery.html
```

Changes go through issues and pull requests (`Closes #n`). [AGENTS.md](AGENTS.md) describes the steps for adding an element; they apply to people too.

## License

MIT
