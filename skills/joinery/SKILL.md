---
name: joinery
description: Build or change screens in a project that uses the joinery design system (@codecaros/joinery-* or codecaros-joinery). Use before designing, styling or adding UI, so the result uses joinery components and tokens instead of a new look.
---

# joinery

joinery has already made the visual decisions. Your job is to pick the right component and compose it, not to restyle it.

## Before you start

1. Read `DESIGN.md` at the project root. If it is missing, copy it from `node_modules/@codecaros/joinery-core/design/<theme>/DESIGN.md` (Python: `joinery/static/design/<theme>/DESIGN.md` inside the installed `codecaros-joinery`) (`plain` unless the project sets another theme with `data-theme`). It overrides any palette, type scale or component look another skill would suggest.
2. Check the mode. joinery serves **Operate** (apps, tools, forms, tables, settings) and **Read** (docs, long text). A **Persuade** page (landing page, campaign) needs its own art direction on top; say so to the person instead of stretching joinery into a marketing page.
3. Import from the package that matches the stack: `@codecaros/joinery-react`, `@codecaros/joinery-vue`, `@codecaros/joinery-svelte`, or the Jinja macros from `codecaros-joinery` with `behaviors/auto.js`. Load `@codecaros/joinery-core/joinery.css` once and put `class="jn-root"` on `<body>`: without it the page has the browser's serif font and no joinery background. On `<main>`, `.jn-container` sets the page width and the space around it.

## Which component

| Job | Use | Not |
|---|---|---|
| Run an action on this page | **Button** (one primary per screen) | a link styled as a button |
| A rare destructive action that can't be undone (delete all, reset) | **HoldButton** | a plain Button with `confirm()` |
| An action whose consequence people may not know, or that costs work or money | **ConfirmDialog**, naming the consequence | "Are you sure?" |
| Something that can be undone | do it, then **UndoToast** | asking first |
| Report a result or an error that needs action | **StatusMessage** next to its cause; **Toast** only when the result is not visible where the user is | an alert dialog |
| Enter text | **TextField** | a bare `<input>` |
| A form came back with errors | **ErrorSummary** at the top of main, plus each TextField's error | an alert dialog, or errors only at the fields |
| Switch a view or setting, two to five options | **SegmentedControl** | a Select |
| Pick one of more than five | **Select**; **Combobox** when people type to find | a custom dropdown |
| An on/off setting that applies at once | **ToggleSwitch** | a Checkbox |
| A yes/no choice sent with a form, or consent | **Checkbox** | a ToggleSwitch |
| One answer out of two to five, sent with a form | **RadioGroup** | a Select (hides the options) or a SegmentedControl |
| Several answers to one question, sent with a form | **CheckboxGroup** (`scroll` for a long list) | loose Checkboxes without a legend |
| Facts about one thing, or the answers before a form is sent | **DescriptionList** | a Table with two columns |
| Save and Cancel of a form longer than the window | **ActionBar**, last in the form | your own sticky footer |
| Short input such as a postcode, CVC or date | **TextField** with `width` `"xs"` or `"s"` | a full-width field |
| Several views of related content on one page | **Tabs** | tabs for steps (Stepper) or for navigation (links) |
| An amount people count up or down (guests, weight) | **NumberField** (− and +, unit, min and max); TextField `prefix`/`suffix` for "€" or "https://" | type=number for codes or card numbers |
| Sign in or choose a password | **PasswordField** (Show / Hide, autocomplete current-password or new-password) | a TextField with type=password and no way to check it |
| The state of one item in a queue or row | **ActivityIndicator** (waiting, running, done, failed) | a colored dot alone |
| Several confirmations in a row | **ToastStack** (at most three, the rest wait) | stacking Toasts by hand, or errors in toasts |
| Show who a person is, or who is involved | **Avatar**, **AvatarGroup** (+n for the rest) | a round photo without a name |
| A whole screen | the closest example page: list with filters, detail, table with details, form in steps, check answers, dashboard, settings, sign-in (docs site, Pages; `docs/elements/<id>-page.md`) | an empty file |
| Arrange components on a page | `.jn-stack`, `.jn-cluster`, `.jn-grid`, `.jn-container` with `.jn-gap-1` to `.jn-gap-6` | your own flex or grid CSS with raw gaps |
| Data compared across rows | **Table** (`stickyHeader` and `stickyColumn` when it is larger than its place) | a grid of Cards |
| The details of a table row, without leaving the table | **Table** with `rowHref`, and a **Drawer** with `side="end"`; **SplitPanels** when people go through many rows. Then check: on page 2, sorted and scrolled, open a row and close it: nothing moved, and the focus is on that row | a new page that loses the place, or a click handler on the whole row |
| A queue or a feed of items | **ListGroup** with **ListRow**, **ListSummary** above | a Table |
| A collection with pictures | **Card** | |
| One of several groups of cards on a phone | **ScrollRow** | a carousel that moves by itself |
| A picture too detailed for its place | **ImageViewer** | a link to the image file |
| Narrow a list | **FilterBar**, **FilterChips**, **ActiveFilters** | |
| More items than fit | **Pagination** when people jump to or compare pages; **LoadMore** for feeds that change between loads | |
| Nothing to show yet | **EmptyState**; **Skeleton** for the first load; **ProgressLine** while working | a spinner |
| Actions behind a button | **Menu**; **CommandMenu** for search across commands | |
| A short task in a layer | **Dialog**, **BottomSheet** on phones, **Popover** when the page stays usable | |
| Navigation | **AppBar** (it includes the skip link; **SkipLink** alone only without AppBar); **BottomBar** under 600px (then `withBottomBar` on the AppBar), from 600px **NavRail**, or the links in the AppBar (`withBottomBar`); **Drawer**; **Breadcrumbs** for three or more levels | a hamburger button: joinery has none |
| A finding, a match, the word that changed | **Mark** | `<strong>` is for emphasis in running text |

Every component, with when to use it and when not, is in `DESIGN.md` under Components. The full detail (anatomy, props, events, state, accessibility) is on its page at https://codecaros.github.io/joinery/ and, for tools, in `docs/graph.json` of the joinery repository: `nodes` holds every element with its rules and tokens, `edges` how they relate.

## Rules that are easy to break

- Every color, space, radius and duration is a `--jn-*` custom property. A hex value or a px size outside the tokens is a bug.
- A tool that needs the values as data (Style Dictionary, Terrazzo, a Figma variables import) reads `design/<theme>/light.tokens.json` and `dark.tokens.json` (Design Tokens Format Module 2025.10) from the same package; each token names its custom property in `$extensions`.
- The marker means attention and nothing else; themes other than plain add one accent for progress and pressed states. No gradients, no tinted page backgrounds, no serif display face, no ALL CAPS, no period at the end of a title.
- Targets are at least 44 by 44 px. Inputs stay at 1rem or larger.
- Never remove the focus ring. Every animation has a `prefers-reduced-motion` branch.
- A state never shows by color alone: give it a word.

## Check your work

joinery's own checks (`npm run check`) run only inside the joinery repository. In the project, this lists candidates for raw values; review each line, since media queries need px and some lines are fine:

```sh
grep -rnE "#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|[0-9.]+(px|ms)\b" . \
  --include=*.css --include=*.scss --include=*.vue --include=*.svelte --include=*.jsx --include=*.tsx \
  --include=*.html --include=*.jinja --exclude-dir=node_modules --exclude-dir=dist
```

When you change joinery itself, run `npm run verify` in its repository: `npm run check` (check-registry) tests the anti-patterns, the anatomy and the tokens, and the tests run every component in React, Vue, Svelte and Jinja.
