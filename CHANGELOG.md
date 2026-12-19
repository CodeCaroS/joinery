# Changelog

## 0.2.0

- Behavior in Gherkin: one `.feature` file per component (31 scenarios), run in a real Chromium against React, Vue and Svelte. Shown on each docs page; the registry check requires a feature file.
- Fix: a loading Button kept no accessible name (the label was `visibility: hidden`); it now fades with `opacity`.

## 0.1.0

- Tokens from the unsaid UI: themes plain and blue, each light and dark, via `light-dark()`.
- Shared CSS and 11 components in React, Vue and Svelte: Button, HoldButton, Mark, StatusTag, SegmentedControl, TextField, ProgressLine, Disclosure, NavRail, StatTile, Dialog.
- Registry of 8 foundations, 11 components and 7 patterns with sourced rules and typed relations.
- Generated docs, relation map, token tables, `graph.json` and a visual gallery.
- Tests: cross-framework HTML parity, color contrast in all themes, hold-to-confirm behavior, registry consistency.
