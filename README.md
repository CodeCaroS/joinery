<h1><picture><source media="(prefers-color-scheme: dark)" srcset="brand/joinery-logo-dark.svg"><img src="brand/joinery-logo.svg" alt="joinery" height="64"></picture></h1>

**[Start here](START.md): from an empty folder to a running page · Docs with live previews: [codecaros.github.io/joinery](https://codecaros.github.io/joinery/)**

A design system you can come back to: every element, every rule and every relation between elements written down as data, with the same components in four integrations: **React**, **Vue** and **Svelte** (the three JavaScript frameworks) and **Jinja** for Python. All four render the same HTML on one shared core of tokens, CSS and behaviors.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/gallery-plain-dark.png"><img src="docs/screenshots/gallery-plain-light.png" alt="The top of the joinery gallery in the plain theme: theme and scheme switches, then ActiveFilters, AppBar, Badge, BottomBar, BottomSheet and Breadcrumbs with their examples."></picture>

<sub>Taken from `docs/gallery.html` with `npm run screenshots`.</sub>

## What is in it

| Layer | Where | What |
|---|---|---|
| Tokens | [`tokens/tokens.json`](tokens/tokens.json) | Spacing, type, sizes, motion; the color meanings. Themes (colors and font, light and dark) in [`tokens/themes/`](tokens/themes/): plain, blue, contrast, csv, pencil, lunnoki, and your own ([THEMES.md](THEMES.md)). Built into [`tokens.css`](packages/core/css/tokens.css), and exported per theme and scheme as Design Tokens Format Module 2025.10 files (`packages/core/design/<theme>/<scheme>.tokens.json`) for token tools. |
| CSS | [`packages/core/css/`](packages/core/css/) | One stylesheet per component. All four integrations use the same classes, so the look lives in one place. |
| Behaviors | [`packages/core/behaviors/`](packages/core/behaviors/) | Framework-free logic shared by the wrappers, e.g. the hold-to-confirm state machine, the instant theme switch, view transitions and keyboard shortcuts. |
| Components | [`packages/react`](packages/react/src/), [`packages/vue`](packages/vue/src/), [`packages/svelte`](packages/svelte/src/), [`packages/python`](packages/python/) | Thin wrappers that render the same HTML; Jinja macros plus `behaviors/auto.js` for server-rendered pages. |
| Registry | [`registry/`](registry/) | One JSON file per foundation, component, pattern and choice: purpose, anatomy, props, accessibility, rules with sources, relations, examples. Whole pages are trees of components in `registry/pages/`; `scripts/example-code.mjs` writes their code for each framework. |
| Behavior | [`registry/components/*.feature`](registry/components/) | What each component does, in Gherkin (Given/When/Then). The same scenarios run as tests in React, Vue, Svelte and Jinja. |
| Agents | [`DESIGN.md`](DESIGN.md), [`skills/joinery/`](skills/joinery/SKILL.md) | Generated [DESIGN.md](https://github.com/google-labs-code/design.md) per theme (also in `@codecaros/joinery-core/design/<theme>/DESIGN.md`): copy it to your project root so design skills keep joinery's tokens instead of inventing a look. The `joinery` agent skill tells an agent which component fits which job. |
| Docs | [`docs/`](docs/README.md) | Generated from the registry: a page per element, the [relation map](docs/relations.md), [token tables](docs/tokens.md), [`graph.json`](docs/graph.json) for tools and agents, and a [gallery](docs/gallery.html). |

## The elements

<!-- elements:start -->
**Foundations (20):** Accessibility, Anti-patterns, Base, Color, Copy, Density, Elevation and surfaces, Focus, Icons, Keyboard and access, Layout and viewport, What tests cannot see, Motion, Print, Radius, Security, Sizing, Space, States, Typography.

**Components (82):**

- Actions: ActionBar, Button, CommandMenu, CopyButton, HoldButton, LoadMore, Menu
- Forms: Autocomplete, Calendar, ChatComposer, CheckboxGroup, Checkbox, Combobox, ErrorSummary, FileUpload, NumberField, PasswordField, RadioGroup, RangeSlider, Rating, Select, TextField, ToggleSwitch
- Choosing: ActiveFilters, FilterBar, FilterChips, SegmentedControl, ThemeSwitch, ToggleGroup
- Navigation: AppBar, BottomBar, Breadcrumbs, NavRail, Pagination, SkipLink, Stepper, Tabs, TreeView
- Feedback: ActivityIndicator, Badge, ConsentBanner, EmptyState, ProgressLine, Skeleton, StatusMessage, StatusTag, ToastStack, Toast, UndoToast
- Overlays: BottomSheet, ConfirmDialog, Dialog, Drawer, Popover, Tooltip
- Content and data: Accordion, AvatarGroup, Avatar, Card, ChatLog, CodeBlock, DescriptionList, Disclosure, Icon, ImageGrid, ImageViewer, Kbd, ListGroup, ListRow, ListSummary, Mark, ScrollRow, StatTile, Table, Timeline
- Charts: BarChart, Heatmap, LineChart, Sparkline
- Layout: AspectRatio, Separator, SplitPanels

**Patterns (19):** Agent bridge, Carousel, Dark patterns, Date input, Footer, Forms, Hamburger menu, Hold to confirm, Instant feedback, Landing page, Long lists, Mega menu, Form in steps, Navigation rail, One primary action, Optimistic updates, Details of a table row, Thumb zone, Undo instead of asking.

**Choices (12):** A collection of things, Something on top of the page, Telling people what happened, A number, Before something is deleted, A list behind a button, More items than fit, One answer out of several, A long page in parts, Several answers at once, While people wait, Yes or no.

**Pages (8):** List with filters, Detail page, Form in steps, Check the answers, Dashboard, Settings, Sign in, Table with details.

Each has a page with live previews on [the docs site](https://codecaros.github.io/joinery/).
<!-- elements:end -->

## How relations work

Elements are linked by typed relations: *contains*, *extends*, *implements*, *alternative to*, *pairs with* and *constrains*. Each relation is declared once, on one side, with a note on when it matters. The docs add the reverse side. Links from components to foundations are not written by hand at all: they follow from the tokens a component's CSS actually uses, so they can't go stale.

Example, from [docs/elements/hold-button.md](docs/elements/hold-button.md): HoldButton *extends* Button, *implements* the pattern Hold to confirm, *is an alternative to* Dialog, *is constrained by* Thumb zone, and uses the foundations Color, Motion, Radius, Sizing, Space and Typography through the tokens its CSS uses.

## Where the rules come from

Every rule names its sources, and every source has a kind: **standard** (WCAG), **docs** (WAI-ARIA practices, MDN, Material), **article** (a practitioner's article or a summary of other sources), **product** (the shipped unsaid UI) or **lead** (a short video or image that pointed at an idea and was not verified). A rule without a source is shown as *own assessment*. The full list is at the end of [docs/README.md](docs/README.md).

## How it stays true

`npm run verify` runs everything CI runs, including the docs site check:

- **Registry check** ([`scripts/check-registry.mjs`](scripts/check-registry.mjs)): ids, kinds, relation targets and sources exist; every component has CSS, all three implementations, examples and a feature file; every CSS class is documented in the anatomy and every anatomy part has CSS (unless marked `hook`); every rule names its sources (or `[]` for own assessment); every token used exists; relations aren't declared twice; no CSS uses an anti-pattern (italics, all caps, negative letter spacing, gradients, serif faces, monospace outside CodeBlock, radii outside the tokens); motion stays on transform and opacity with a reduced-motion branch; the framework code, the Jinja macros and the behaviors have no HTML sinks, no click handlers on div or span, no pointer events without key events, no positive tabindex and no image without alt; example titles end without a period. Each check lives in the `checks` list of its foundation.
- **Parity test** ([`tests/parity.test.js`](tests/parity.test.js)): every example is rendered on the server by React, Vue, Svelte and Jinja and must match the documented HTML exactly.
- **Shown code** ([`tests/example-code.test.js`](tests/example-code.test.js)): the code the docs show for every example and every whole page runs in each framework and gives the documented HTML.
- **Contrast test** ([`tests/contrast.test.js`](tests/contrast.test.js)): text pairs reach 4.5:1 and component edges 3:1, in every theme and both schemes, and for themes made from any accent.
- **Behavior scenarios** ([`tests/behavior/`](tests/behavior/)): every Gherkin scenario runs in a real Chromium against the React, Vue, Svelte and Jinja component, with real clicks, keys and the native dialog. Steps speak in roles and accessible names, so a scenario also checks what a screen reader gets.
- **Accessibility** ([`tests/behavior/a11y.test.js`](tests/behavior/a11y.test.js), [`forced-colors.test.js`](tests/behavior/forced-colors.test.js)): axe-core (WCAG 2.2 AA) over every example in all four integrations and every built-in theme, reflow at 320 px and 200% text, focus not obscured, Windows high contrast.
- **Unit test** ([`tests/hold.test.js`](tests/hold.test.js)): the hold-to-confirm state machine.
- **Screen readers** ([`tests/behavior/screen-reader.test.js`](tests/behavior/screen-reader.test.js), [`tests/screen-readers/`](tests/screen-readers/)): Guidepup's virtual screen reader reads every example in all four integrations; they must announce the same and name every control, and the transcripts are in [`docs/screen-reader/`](docs/screen-reader/) and on each docs page. NVDA (Windows) and VoiceOver (macOS) read the key examples in a separate workflow and upload what they said.
- **Docs site** ([`tests/site/check.mjs`](tests/site/check.mjs)): builds the site and runs axe-core on every page and preview, checks links and skip links, and fails on console errors (a CSP violation shows up there).
- Generated files (`docs/`, `tokens.css`, the element list in this README) must be committed.

## Use it

**[START.md](START.md)** (also on the [docs site](https://codecaros.github.io/joinery/start.html)) takes you from an empty folder to a running page for React, Vue, Svelte and Python/Jinja. It also lists the supported versions and browsers, and explains how joinery's versions work.

Four packages on npm, all with the same version: [`@codecaros/joinery-core`](packages/core/) (tokens, CSS, behaviors) and one per framework, plus `codecaros-joinery` on PyPI. React and Vue ship compiled JavaScript, so the packages themselves need no JSX or `.vue` build step (your app still needs one if it is written in JSX or single-file components). Svelte ships its sources, as Svelte libraries do. Every release is published from GitHub Actions with a provenance statement ([RELEASING.md](RELEASING.md)). The first release is still pending, so START.md shows how to install from the repository until then.

Put `class="jn-root"` on `<body>`. Set `data-theme` on `<html>` for a theme other than plain (`blue`, `contrast`, `csv`, `pencil`, `lunnoki` or your own, see [THEMES.md](THEMES.md)), and `data-scheme="light"` or `"dark"` to override the system setting.

## Work on it

```sh
npm install
npx playwright install chromium   # once, for the behavior scenarios
npm run build
pip install ./packages/python pyyaml   # once, for the parity tests; needs the build before it
npm run verify      # tokens, registry check, docs, tests, docs site
open docs/gallery.html
```

Changes go through issues and pull requests (`Closes #n`); [CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the steps. [GUIDELINES.md](GUIDELINES.md) sets the binding quality criteria (Must, Should, May) and how each one is checked; [AGENTS.md](AGENTS.md) describes the steps for adding an element. Both apply to people too.

## License

MIT
