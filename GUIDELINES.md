# Guidelines

Binding quality criteria for joinery. This is not a big rulebook. It is a short list of what keeps components from drifting apart over time, from becoming hard to use with a keyboard or a screen reader, and from behaving differently in React, Vue, Svelte and Jinja.

- **Must**: a PR that breaks it is not merged.
- **Should**: the default; a PR that deviates says why.
- **May**: allowed when it helps.

Every rule says how it is checked. **CI** means `npm run verify` fails, **Review** means a person checks it in the PR, and an issue number means that the automatic check is still missing. The document never claims more than the checks enforce.

The one rule above all others: **the four integrations are implementations of one component specification, not four products.** The specification is the registry entry (`registry/components/<id>.json`) and its behavior file (`<id>.feature`).

## 1. Quality criteria for every new or changed component

| | Rule | Checked by |
|---|---|---|
| Must | **Semantics.** Native HTML elements first (`button`, `a`, `dialog`, `input`, `fieldset`, lists). ARIA only adds what HTML can't say. No click handlers on `div`/`span`, no positive `tabindex`, `alt` on every image. | CI: [Keyboard and access](docs/elements/keyboard.md) checks in `check-registry` |
| Must | **WCAG 2.2 AA** for every example, in every built-in theme (light and dark) and on every docs page. The pages inside the Playground are an agent's work with its mistakes; `evals/` scores them. | CI: axe-core in `tests/behavior/a11y.test.js` and `tests/site/check.mjs` |
| Must | **Same announcement everywhere.** A screen reader announces every example the same in React, Vue, Svelte and Jinja, and names every control. A deliberate change to what is announced updates `docs/screen-reader/<id>.md` in the same PR. | CI: virtual screen reader in `tests/behavior/screen-reader.test.js`; NVDA and VoiceOver in `screen-readers.yml` (reporting, not blocking yet) |
| Must | **Keyboard.** Everything that works with a pointer also works with keys, in the order the APG pattern for the component describes. Every interactive component has at least one keyboard scenario in its `.feature` file. | CI: the scenarios run in all four integrations. Review: that the keyboard scenario exists |
| Must | **Focus.** A visible focus ring (never `outline: none`), a logical order, focus moved and returned correctly by dialogs, sheets and menus, and never hidden behind sticky bars. | CI: [Focus](docs/elements/focus.md) check, focus scenarios, the focus-not-obscured test in `a11y.test.js` |
| Must | **Screen readers.** Name, role, state and errors make sense when read aloud. Scenarios use roles and accessible names only. | CI: Gherkin steps by role and name. Manual: a screen reader pass for new interactive components (#80) |
| Must | **Reflow and zoom.** No sideways scrolling at 320 px wide (= 400 % zoom on a 1280 px screen) or with text at 200 %. | CI: reflow test in `a11y.test.js` |
| Must | **Motion.** Movement and fades use transform and opacity only (colors may fade), and a `prefers-reduced-motion` branch in every file that moves. | CI: [Motion](docs/elements/motion.md) checks in `check-registry` (`motion.test.js` covers the instant theme switch) |
| Must | **Eight states.** Every interactive component names default, hover, focus, active, disabled, loading, error and success in its registry entry (`interaction`), each with its look or "n/a: <reason>". Hover only inside `@media (hover: hover)`, a pressed (`:active`) state for every hovered control, and no browser tap flash on top of it. | CI: [States](docs/elements/states.md) checks in `check-registry` |
| Must | **Phones.** Text in inputs, selects and textareas is at least 16px (iOS zooms into smaller ones); controls with their own pressed state set `touch-action: manipulation`. | CI: the 16px test in `a11y.test.js`; States check 4. Review: `touch-action` |
| Must | **Contrast.** Text 4.5:1, component edges, states and focus rings 3:1, in every theme and scheme, and in forced colors. | CI: `contrast.test.js`, `forced-colors.test.js` |
| Must | **Errors in words.** An error says what is wrong and what to do, next to the field or item, and never by color alone. | Review; rule `wcag-use-of-color` in the registry |

Automated accessibility tests find only part of the problems. A new interactive component also gets one manual keyboard run and one screen reader run before it is marked `stable` (#80); the results go into its registry field `tested`. Components marked `stable` before 0.54.0 still wait for that check, and their pages say so.

## 2. Architecture and API rules

| | Rule | Checked by |
|---|---|---|
| Must | **One specification.** The same example renders the same HTML in all four integrations, and the same scenarios pass in all four. | CI: `parity.test.js`, `packages.test.js`, `features.test.js` |
| Must | **Same names.** The same prop means the same thing everywhere, with the same name, in Jinja too (camelCase like `closeLabel`; only `class` is `class_`). Events have one name: React `onX`, Vue `@x`, Svelte `onx`, vanilla `joinery:x`. | CI: `tests/api.test.js` (prop names and events in all four integrations and the registry) |
| Must | **Native attributes pass through** to the element named in the registry (`autocomplete`, `required`, `min`, `disabled`, `aria-*`). | CI: registry field `attributes` (an anatomy part, shown on every component page); `parity.test.js` renders each component with an extra attribute and checks where it lands in all four integrations |
| Must | **Defaults.** Every optional prop has a stated default, the same in all four integrations. | CI: `tests/api.test.js` compares the defaults in the code with each other and with the registry |
| Must | **State model.** Each component says whether its state is controlled by the app (value and change event, `v-model`, `bind:value`) or held by itself, and behaves the same way in every framework. | CI: registry field `state` (`none`, `own`, `controlled`, `both`), shown on every component page |
| Must | **CSS isolation.** Every selector starts with a `.jn-` class; no element, universal or `:root` selectors in a component file (`css/components/`), only the foundation files (`base.css`, `tokens.css`, `motion.css` and the like) set page-wide rules; `:root:has(.jn-…)` and `:root[data-theme] .jn-…` only to react to a component or theme. No global side effects. | CI: `npm run check` (CSS isolation) |
| Must | **Strict CSP.** No `style=""` attributes and no inline scripts; variables are set through the CSSOM. | CI: [Security](docs/elements/security.md) checks in `check-registry`, the site check (its CSP has no `'unsafe-inline'`, so a style attribute is a console error; only the Playground's sample pages allow inline styles, never scripts) |
| Should | **Few props.** A prop needs a real use case in the registry's examples. | Review |
| Should | **Composition.** Components combine through children, slots and documented parts, not by reaching into each other's internals. | Review |
| Should | **Extension points.** `className` / `class` / `class_` and extra attributes on the root. New looks come through tokens and themes, not overrides. | Review |
| Must | **Compatibility.** An existing prop, event, default, behavior or visible result does not change without a CHANGELOG entry under "Breaking" and a migration note. See section 4. | Review. Visual changes: #100 |

## 3. Design and theming rules

| | Rule | Checked by |
|---|---|---|
| Must | **Tokens only.** No one-off colors, spacing, font sizes, shadows, radii or durations; everything is a `var(--jn-…)`. 1 or 2px optical nudges carry a comment (Review). | CI: radii, colors in themes, motion, and the [Typography](docs/elements/typography.md), [Space](docs/elements/space.md) and [Elevation](docs/elements/elevation.md) checks for font sizes, spacing and shadows |
| Should | **Meaning before value.** Components use semantic tokens (`--jn-color-ink`, `--jn-color-error`), never palette steps. | Review. Token tiers: written in [Color](docs/elements/color.md); neutrals as an OKLCH lightness scale: `lightness.test.js` |
| Must | **Every theme.** A component works in all built-in themes and in a theme made from any accent. | CI: `contrast.test.js` and axe in every built-in theme |
| Must | **Light and dark** are checked as a whole (text, edges, states, focus), not only the background. | CI: as above |
| Must | **States.** Hover, focus, active, disabled, loading and error look and behave the same way across components (same tokens, same cues besides color). | Review |
| Must | **Forced colors** (Windows high contrast): every state shown with a fill stays visible. | CI: `forced-colors.test.js` (the states it lists, in all four integrations) |
| Should | **Right-to-left**: logical properties (`inline-start`, `margin-inline`) instead of left/right. | CI: [Layout](docs/elements/layout.md) check for physical sides; reflow at 320 px and mirror-image checks in right-to-left in `a11y.test.js` |
| Must | **Taste.** The [Anti-patterns](docs/elements/anti-patterns.md) hold: no gradients, serif faces, monospace outside code (CodeBlock), italics, all caps, tinted backgrounds. | CI: anti-pattern checks |

## 4. Testing and release rules

| Area | What is expected | Where |
|---|---|---|
| Behavior | Props, defaults, events, state changes, written as scenarios | `registry/components/*.feature`, run by `tests/behavior/features.test.js` |
| Logic | Shared state machines and helpers | `tests/*.test.js` (hold, commands, shortcut …) |
| Parity | The same HTML from React, Vue, Svelte and Jinja, rendered on the server | `tests/parity.test.js` |
| Accessibility | axe-core, reflow, focus, forced colors, screen readers (virtual on every example, NVDA and VoiceOver on key examples), plus spot checks by a person | `tests/behavior/a11y.test.js`, `tests/behavior/screen-reader.test.js`, `tests/screen-readers/`, #80 |
| Visual regression | No unintended visual changes: every example in every theme, light and dark, compared with the base branch. A deliberate change gets the label `visual change` and a CHANGELOG line | CI: job `visual` in `visual.yml` (`scripts/visual-compare.mjs`); before, after and diff pictures in its artifact. Review: hover and pressed looks (the pictures are at rest), and any change to `visual-compare.mjs` or the job itself, since the pull request's own copy judges it |
| Browsers | A stated browser baseline | [START.md](START.md#compatibility) |
| Build | Packages and docs build reproducibly from the lockfile | CI: `npm ci`, `npm run verify` |

**Versions** ([Semantic Versioning](https://semver.org/)):

- **Patch**: bug fixes without any change to the API or to intended behavior.
- **Minor**: new components and backwards-compatible additions.
- **Major**: breaking changes, including visible or behavioral changes that users rely on, even when no prop changed.
- While joinery is **0.x**, a breaking change raises the minor version and is listed under **Breaking** in the CHANGELOG with a migration note. From 1.0 on, it raises the major version.
- **Deprecation**: the registry entry gets `"status": "deprecated"` and names its replacement. The docs show this, and the API is kept for at least one more minor release (0.x) or one more major release (from 1.0), with migration steps in the CHANGELOG.
- Every release matches its docs: the examples in the registry are the tests.

## 5. Documentation rules

| | Rule | Checked by |
|---|---|---|
| Must | **No promise without code.** Docs are generated from the registry, and every example in the docs is a test. Nothing else describes behavior. | CI: docs must be committed after `build-docs`; examples run in parity |
| Must | **Plain copy.** No filler words that stand in for a fact (the list is on the Copy page), no stock lines, no template residue, and button labels that name the action ("Copy code", not "Click here"). | CI: [Copy](docs/elements/copy.md) checks in `check-registry` (registry, hand-written docs, default labels) |
| Must | **Every rule has a source** or is marked as own assessment. | CI: `check-registry` |
| Should | **One page order** for every component: purpose, when to use, when not to use, examples, import, props, events, states, accessibility, rules (and the checklist of a foundation), behavior, related components, then anatomy, tokens and sources. | CI: generated by `build-docs` and `build-site` in this order |
| Should | **Plain words.** Short sentences, terms explained where first used, titles without a period. | CI for titles. Review for the rest |

## Definition of done for a component

A component is done when all of these are true:

- [ ] Issue exists, and the PR says `Closes #n`.
- [ ] Registry entry: summary, when to use and when not to use, anatomy, props with defaults, events, state model, the eight interaction states, accessibility notes, rules with sources, relations, at least one example.
- [ ] Behavior file with scenarios, including at least one for the keyboard; all pass in React, Vue, Svelte and Jinja.
- [ ] CSS uses only tokens and `.jn-` selectors, logical properties, a reduced-motion branch where it moves.
- [ ] Four implementations plus the `enhance.js` behavior, exported, with the same HTML.
- [ ] axe clean in all looks, reflow at 320 px and 200 % text, forced colors.
- [ ] Screen reader transcript (`docs/screen-reader/<id>.md`) read and, if it changed, updated on purpose.
- [ ] Manual keyboard and screen reader run for interactive components (#80).
- [ ] For a component agents will pick by themselves: a prompt in [evals/prompts.json](evals/prompts.json) that leads to it, and after `npm run eval` no mistake that comes back in several pages (see [evals/README.md](evals/README.md)). Fix it in joinery, not in the prompt.
- [ ] CHANGELOG entry and version raised; `npm run verify` green.
- [ ] The `critic` subagent (`.claude/agents/critic.md`) reviewed the diff; its findings are fixed or answered in the PR.

## Reference standards

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): accessibility requirements, AA as the target.
- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/): interaction patterns and keyboard behavior.
- [HTML Living Standard](https://html.spec.whatwg.org/): native elements and their behavior.
- [CSS Custom Properties](https://www.w3.org/TR/css-variables-1/): the basis of tokens and themes.
- [Semantic Versioning 2.0.0](https://semver.org/): version numbers and compatibility.
