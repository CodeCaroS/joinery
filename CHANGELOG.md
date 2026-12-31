# Changelog

## 0.62.0

The details of a table row, without leaving the table (closes #276).

New:

- **Table**: `rowHref` names the field with a row's address and makes the row's name a link. `onOpen` (`@open`, `onopen`, `joinery:open`) gets that address and keeps the page, so the app can show the row here; Ctrl or Cmd and a press still open a new tab. `current` marks the row that is open.
- **Drawer**: `side="end"` slides in from the other edge and is wider, for details. `items` can be left out: then the drawer shows your own content and has no navigation.
- Pattern "Details of a table row" and the example page "Table with details", with code for React, Vue, Svelte and Jinja.

## 0.61.0

Focus, typed values and checks: what a review of the whole repository found (closes #268 to #274).

Breaking, and how to move:

- **Combobox** with `name` sends the value in a form, no longer the label, and with `multiple` one entry per chosen value. If the server reads the label (`country=Germany`), read the value (`country=de`) instead. The text field itself has no `name` any more.
- **Pagination** without `href`: Previous on the first page and Next on the last are now a `<button aria-disabled="true">`, no longer a `<span role="link">`. Tests that look for a link there need `button`.
- **Combobox** and **Autocomplete** follow the app's value. In React and Vue, a Combobox that gets a fixed `value` only to start with goes back to it after a pick: keep the value from `onChange`, or leave `value` out. In a form with `enhance.js` or without `value` nothing changes.
- **Combobox**: text that matches no option does not reach the server. When Enter sends the form, the field first goes back to the last choice, or to empty when it was emptied. While results load, Enter does not send the form.

Fixed:

- The focus no longer falls to the top of the page: when a Dialog, BottomSheet, Drawer, CommandMenu or ConfirmDialog is taken out of the page while open, when Pagination reaches its end, after Retry and Remove in FileUpload, and when "Show fewer" in FilterChips goes away.
- NumberField: the scroll wheel no longer changes the number.
- Vue: TextField and PasswordField without `v-model` keep what was typed when they render again.
- Combobox and Autocomplete show the value the app sets, also while the field has the focus.
- React 19: every component that passes its other attributes to one element also passes `ref` to it, and the types allow it. React 18 never hands a `ref` to a function component, so there it still does nothing.
- `enhance.js`: Tabs inside Tabs keep their own selection.
- Table: Ä sorts beside A, not after Z, and with `enhance.js` rows with the same value keep their order.
- A form that is reset also resets a Combobox and an Autocomplete to the value they had before the user changed them, reports that, and hides the clear button of an empty TextField.
- Two ActionBars or filter bars at once: the taller one counts, and one that goes leaves the other's room.
- `behaviors/theme-boot.js` is no longer dropped by bundlers when imported.

Docs and tools:

- START.md works from a fresh clone, and THEMES.md's command writes a stylesheet that applies. "On this page" links stop at their heading. The search also knows common names such as "date picker", "snackbar" and "sidebar" (registry field `aliases`).
- Raw durations in CSS, new generated files that were never committed, renamed examples and a Python package without its CSS now fail a check.
- A release is built in a job that cannot publish; only the finished packages go to the jobs that can.

## 0.60.0

Whole pages to start from (closes #250, #262, #263).

New:

- Seven example pages made only of joinery: a list with filters, a detail page, a form in steps, the page to check the answers, a dashboard, settings and sign-in. Each has its code for React, Vue, Svelte and Jinja, on the docs site under Pages and in `docs/elements/`.
- Pattern "Form in steps": when to split a form, going back, drafts, errors, and the page to check every answer before sending.
- The docs site has a first page that says what joinery is. The overview of elements is now `elements.html`; links to a search or a group on the old address still work.

Fixed:

- The code the docs show for each example works when it is pasted. React code showed fields that could not be changed, Vue code used `value` where the component takes `v-model`, and in Svelte the app did not get the new value. Tests render all of it, and change every field of the React code in a browser.

## 0.59.0

Types for every package, Tailwind and paper (closes #259, #260, #261).

New:

- Vue and Svelte: type declarations for every component, generated from the registry like React's, with slots or snippets and `v-model` or `bind:`. CI compiles every example and an app's usual calls with `vue-tsc` and `svelte-check`.
- core: types for the functions an app calls itself, such as `changeView()`, `matchesShortcut()`, `createTheme()` and `checkFiles()`. Declarations of your own for them can go.
- Tailwind 4: `@codecaros/joinery-core/tailwind.css` puts joinery in a layer between Tailwind's reset and its utilities, makes the tokens utilities (`bg-soft`, `text-quiet`, `rounded-md`), and lets `dark:` follow `data-scheme`. If you wrote this by hand, replace it.
- Print: a page comes out in black on white, without the app's bars and buttons, with Disclosures, Accordions, tree branches and all tabs open, and boxes that scroll grown to their content. `jn-no-print` and `jn-print-only` change it. If your app has print styles of its own, compare a printed page once.

## 0.58.0

What three apps still built by hand (closes #249, #251, #255, #256, #257, #258).

Breaking, and how to move:

- Headings inside `.jn-root` that have no size of their own take the type scale: h1 the largest step, h2 the next, h3 and h4 the body size. A size your own CSS sets still wins, whatever its specificity; only CSS in a cascade layer (`@layer`, so Tailwind 4 too) loses against it, as it does against the rest of joinery unless you import joinery into a layer. If your page counted on the browser's sizes, set them in your CSS.
- An empty StatusMessage takes no space, so the gap a grid or `.jn-stack` left for it is gone.
- The search field of a FilterBar grows into the free width. To keep it narrow, set a `max-inline-size` on it.
- A Dialog outside `.jn-root` is as wide as one inside it. Its padding used to come on top, and on a phone it ran past the edge.

New:

- CheckboxGroup: several answers to one question, as a fieldset with one hint and one error. The value is the list of ticked values. `scroll` keeps a long list in a box of its own.
- DescriptionList: facts as name and value, in rows or side by side. A row can end with a link such as "Change", which a screen reader reads as "Change delivery".
- ActionBar: the buttons of a long form stay at the bottom of the window, above a BottomBar, and a focused field scrolls to above it.
- Table: `stickyHeader` and `stickyColumn` keep the names in view while a large table scrolls.
- Checkbox: `todo` crosses a ticked item out. Dialog: `size="wide"`. AppBar: `withBottomBar` hides its links on a phone, where the BottomBar has them.
- `.jn-quiet` and `.jn-small` for a remark, a date or a source.
- React: the types accept an element where the component shows one, such as a label, a hint, a title or the text of an error. The registry calls such a prop `text`.

## 0.57.1

Fixed:

- Starting a new view change while another is starting no longer reports an unhandled browser rejection.

## 0.57.0

What an app with a router and TypeScript needs (closes #242, #243, #244, #245, #246, #247).

New:

- React and Vue: `setLink()` takes your router's link component once, and every link to a page of your app goes through it instead of loading the page again. Links to other sites stay plain `<a>`. START.md shows it for Next.js, React Router and Vue Router.
- React: type declarations for every component, generated from the registry, with the props exported as `ButtonProps` and so on. A choice from a list keeps the type of its values. CI compiles every example of the registry against them.
- React: the package is marked `"use client"`, so a server component in Next.js can import from it.
- The docs mark required props, and say what each event carries. Props tables with a `|` in a type are whole again on GitHub.
- Instant feedback, ProgressLine and Stepper say when feedback has to show (0.1, 1 and 10 seconds), why a bar never starts part full, and that steps already done count as done.
- ErrorSummary: pass the errors of the last submit, not live ones.

Fixed:

- A Dialog, ConfirmDialog or popover directly inside `.jn-stack` opened at the top edge instead of in the middle.

## 0.56.0

What a small shop needs: a theme, a price, a look inside and a row to swipe (closes #237, #238, #239, #240).

Breaking, and how to move:

- A ThemeSwitch without a `themes` list has one more button, `lunnoki`. Pass `themes` to keep the list you had.

New:

- New theme `lunnoki`: deep blue ink on white, moonlight on a night sky in the dark scheme, a gold marker, Alegreya Sans where it is installed.
- Card has a price: `price` in large figures and, crossed out beside it, `comparePrice` with a word for screen readers before it (`compareLabel`).
- New component ImageViewer: a small button that opens a picture large in a Dialog. On a phone the picture keeps a readable width and scrolls in a region of its own. Status `preview` until the manual keyboard and screen reader run (#80).
- New component ScrollRow: a titled row of cards that scrolls sideways and snaps, with two buttons and a count when not all of them fit. It never moves by itself, and without a script it is a plain scrolling list. Status `preview` too.

## 0.55.0

Which component when, and a check with weak prompts (closes #110).

Breaking, and how to move:

- AppBar keeps `--jn-space-3` from the window's edges by itself. If your page gives it side padding in a wrapper of its own, remove that, or use `.jn-container` as the wrapper: there the bar adds nothing.
- `main.jn-container` has `--jn-space-5` above and below. Remove your own block padding, or keep it: a class of your own on it, loaded after joinery's CSS, wins.

New:

- Twelve choices compare the elements people mix up, with pictures and one sentence on when to pick which: one answer out of several, a list behind a button, something on top of the page, more items than fit, before something is deleted, and seven more. Every element's page links the choices it is in, and `docs/graph.json` and `DESIGN.md` carry them (kind `choice`).
- `npm run eval` gives an agent twelve vague prompts and joinery's instructions, and scores the pages it builds. The Playground in the docs shows them. The first run led to the fixes below.
- Card without `href`: the title is plain text, for an item that has no page of its own.

Fixed, found by these runs:

- Pages started right at the top edge, or right below the bar (see above).
- The AppBar's name touched the window's edge.
- In a stacked Table, a StatusTag or a Button in a cell was stretched to the width of the column.
- The instructions for agents (AGENTS.md, the skill) say that every page needs `class="jn-root"` on the body; two of twelve pages had the browser's serif font.
- StatusTag's documentation names its three modifier classes; agents invented others.

## 0.54.0

Quotes, navigation transitions, and what automated tests cannot see (closes #154, #233, #234).

- New class `.jn-quote` for a paragraph that starts with a quotation mark: the mark hangs outside the edge and the first letters line up.
- Motion has rules for changing views: when to slide with a direction, when to cross-fade or change at once, when an item grows into its page, and when a layer is the better choice; each with its reduced-motion branch.
- New foundation "What tests cannot see": what stays open after the automated checks, five steps to check a component by hand, and the European Accessibility Act in short. The registry field `tested` records each check, and every interactive component shows it.
- NVDA in CI reads all 12 pages: it no longer enters a page through a field, where it read nothing after the first line.

## 0.53.2

- Docs overview: the picture and the name of a component share one frame, so it is clear which belong together (closes #231). The packages are unchanged.

## 0.53.1

The docs are easier to find your way in (closes #229). The packages are unchanged.

- The overview starts with the components, each as a tile with a picture of it in the look you chose; patterns and foundations follow as short lists.
- One row of groups replaces the kind switch and the group chips. Search and groups stay in reach while you scroll, and Show all takes every filter back. Old links with `?kind=` still work.
- Element pages show when to use an element and its examples; props, accessibility, rules, behavior and the rest are closed sections that a link or a click opens. On wide screens the table of contents stays beside the text, and every page ends with the other elements of its group.
- Density, color mode and theme are behind one Look button, so the header is one row, two on a phone.

## 0.53.0

A compact version of everything (closes #222), and SplitPanels that resize without dragging (closes #225).

Breaking, and how to move:

- SplitPanels shows two small arrows on its line and is at least 72px high (112px on touch) while the panes sit side by side; give a lower box more room. Markup of your own needs the two `jn-split__step` spans of the example to get the arrows.
- SplitPanels: while dragging, the line keeps its distance to the pointer (it jumped by up to half its width). Tests that drag to an exact pixel need the new value.
- The skip link is 44px high (was 41px). At 200 % text avatars are 72px (were 88px), and the gap beside the chevron of Disclosure and TreeView is wider. A ListRow link's touch target is 49px (was 52px).

Everything else looks as before without `data-density`.

- `data-density="compact"` on `<html>`, any container or a single component makes everything inside it smaller: the space scale becomes 4, 6, 12, 16, 24, 32 px and with a mouse buttons, fields, options and tabs are 32px high instead of 44px. Text sizes stay, targets never go below 24px, and touch screens keep 44px. `data-density="default"` switches back inside a compact area. See the new Density foundation.
- On form fields the attribute reaches the control, and the label, hint and error around it follow.
- New token `--jn-size-control-pad`: the space above and below the text of a control.
- Table and TreeView keep their `density` prop, which goes one step further.
- SplitPanels: a tap on one of the arrows moves the line one step, as the arrow keys do (WCAG 2.5.7).
- The docs have a switch between normal and compact beside the theme switch.

## 0.52.0

Icons before and after the label on buttons and navigation items, and icons an app can swap for its own set (closes #220, #221).

Breaking, and how to move:

- NavRail and BottomBar: an svg you pass as `icon` is no longer forced into strokes, so filled sets such as Font Awesome look right. A stroke icon without stroke attributes of its own needs `class="jn-icon"`.
- NavRail and BottomBar: an `icon` that is the name of a joinery icon ("home") now draws that icon; any other text is still shown as it is.
- The marks in Dialog, Drawer, BottomSheet, TextField, NumberField, Stepper, StatusMessage and ActiveFilters are drawn by CSS (`<span class="jn-glyph jn-glyph--close">`) and are no longer text in the HTML. Your own markup or tests that look for "✕" need the new span. If you import single CSS files instead of joinery.css, add `icons.css`.

- `iconStart` and `iconEnd` on Button, CopyButton, HoldButton, ConfirmDialog (its confirming button), LoadMore, ChatComposer, Popover and Menu (their buttons), Disclosure, ListRow and Pagination, and on the items of AppBar, NavRail, BottomBar, Drawer, Tabs, Menu, CommandMenu, Breadcrumbs, SegmentedControl, ToggleGroup, FilterChips, TreeView, Stepper and Accordion. Each takes the name of an icon or your own element, and is decoration: the label stays the name.
- `setIcons({ close: faXmark })` replaces named icons everywhere at once: Font Awesome's icon objects, an icon font's classes, or your own paths. In Python `joinery.setup(env, icons={...})`.
- The marks components draw are characters in `--jn-glyph-*` properties; `css/icon-sets/font-awesome.css` sets them all for Font Awesome 6 and 7 and is the template for other icon fonts. See THEMES.md.
- Icons in secondary and danger buttons and in disclosure summaries have the 2px stroke that goes with their bold text.
- Stepper: the underline of a finished step's link no longer runs under its check mark.

## 0.51.0

A critical audit of all 17 foundations: what they say now matches what ships, and what they ask for now holds everywhere (closes #223).

Breaking, and how to move:

- Your own theme files: the build now also checks error and ok on soft, and ok and accent on raised surfaces (3:1 or 4.5:1 as for the other pairs). If a theme fails, change that color in its file; a theme made with `npm run theme -- new` passes from the start.
- `.jn-prose` is 60ch wide (was 65ch), so a line stays under 80 characters. To keep the old width, set `max-inline-size: 65ch` on it.
- h5 and h6 inside `.jn-root` have the size of the body text (they were smaller than it).
- `jn-icon--optical` is no longer mirrored right to left. If your app mirrors a glyph itself, add `.your-glyph:dir(rtl) { translate: calc(var(--jn-icon-size) / -8) 0; }`.
- RangeSlider: a tap on the track moves the nearest thumb there and reports `change`. Tests that click the track and expect nothing need the new value.
- `matchesShortcut`: Shift with a character (Shift+K) no longer fires while typing in a field. An app that wants it there handles that key itself.
- StatusTag: the running dot pulses four times, then rests (WCAG 2.2.2). To keep it going, set `.jn-status--running::before { animation-iteration-count: infinite; }` and offer a way to stop it.
- Screenshots change: see the visible changes below.

Visible changes:

- Primary button: hover and press now show in every theme (a mixed fill instead of `brightness()`, which leaves black black). Disabled and busy buttons no longer react to hover.
- Icons keep their line width in px at every size, so they look slightly heavier than before.
- Touch targets are at least 44px on touch screens for small buttons, chips, segmented options, sort buttons, checkbox and radio rows, list rows, breadcrumbs, stepper steps, ErrorSummary links, slider thumbs (the thumb you see stays 24px) and compact TreeView rows. The SplitPanels divider and the remove buttons of ActiveFilters too. With a mouse nothing grows, except the links in Breadcrumbs, ListRow and ErrorSummary, to 24px.
- Disabled menu items fade like other disabled controls. The blue theme's dark raised surface is slightly darker, so the accent on it reaches 3:1.

Fixed:

- The focus ring is drawn whole in SegmentedControl, ThemeSwitch, Table, Heatmap and Disclosure; it was cut off at some edges.
- Windows high contrast: RangeSlider shows its line and the chosen range; disabled menu items and month buttons are grey.
- Every button and link answers a press, also with reduced motion: number steps, chosen filter chips, pressed toggle items, the ToggleSwitch, chosen Combobox chips, sort buttons and the links in AppBar, ChatLog, ConsentBanner, ListGroup, ListRow and Stepper did not. A test now holds down every one in the examples. iOS Safari shows pressed states at all (`behaviors/press.js`, loaded by every integration).
- At 200 % text, fields with a width hint no longer overflow a phone, and Timeline, Avatar and Calendar no longer cut their text.
- A BottomBar hidden on wide screens (`jn-compact-only`) no longer leaves room behind. Safe-area insets now cover the sides of BottomBar and BottomSheet, the Drawer's top, the SkipLink and the sticky FilterBar.
- `hidden="until-found"` content stays findable with the browser's search.
- The registry checks catch common forms they missed (unfiltered links in every integration, HTML sinks, styles, colors, radii, fonts, gradients, copy), and are tested with samples.
- The examples no longer suggest shortcuts that browsers already use (Ctrl+D, Ctrl+1).
- Rules without a source that carries them are marked as our own assessment; wrong citations are replaced or removed.

## 0.50.0

Deprecated parts removed, twelve accessibility findings fixed, a compact TreeView, and the components page filters by group (closes #216, #217, #218, #219).

Breaking, and how to move:

- YearHeatmap is gone (deprecated since 0.48.0), in React, Vue, Svelte and Jinja, with its registry entry and docs page. Use `<Heatmap preset="year" current={today}>` (Jinja: `Heatmap(label, preset="year", current=today, year=...)`); it draws the same grid.
- Jinja: the old snake_case prop names are gone. RangeSlider takes only `lowLabel`, `highLabel` and `toText` (no `low_label`, `high_label`, `to_text`), Stepper only `countText` and `doneLabel` (no `count_text`, `done_label`). An old name is now passed through as an HTML attribute and no longer changes the words. The `jn_renamed` and `jn_without` globals are removed with them.
- Heatmap: cells are buttons only with the new `selectable` prop. If you use `onSelect` (`@select`, `onselect`, `joinery:select`), add `selectable`, or clicks no longer report. Without it each cell is a focusable image with the same name, so nobody meets hundreds of buttons that do nothing; the arrow keys work either way.
- HoldButton: a press that was not held to the end no longer does nothing. The label turns into "Confirm: Delete all" (`confirmLabel`) and a second press confirms, because a screen reader, voice or switch control only sends a plain click. Both steps are announced (`confirmedLabel`). Escape or leaving the button takes it back. The default `hint` is now "Press and hold to confirm, or press twice."; `data-state` can be `asking`, and your own `createHold` wiring needs `press()`, `keyUp()` and `leave()`. Tests that find the button by its name need the new hint.
- UndoToast: while it is open, Ctrl+Z (Command+Z on Apple) undoes from anywhere outside a text field. If your app has its own undo on that key, handle it first and call `preventDefault()`. The message carries hidden words about it (`undoHint`).
- RadioGroup: the fieldset has `role="radiogroup"`; tests that look for a `group` look for a `radiogroup`.
- FileUpload: the status line names each failed file and why ("1 failed: clip.mov (File too large)").

- UndoToast, Toast, ToastStack: `duration={0}` means no time limit; the toast stays, with a Dismiss button (`dismissLabel`) that reports `expire`.
- Drawer and BottomSheet: the sticky bar no longer covers what gets focus in a long list.
- Calendar: the chosen day's button says it is chosen (`aria-pressed`), not only its grid cell.
- RadioGroup: an error marks the group `aria-invalid` and describes each radio. FileUpload: Retry is described by its file's error.
- Skeleton: `label` ("Loading videos") gives screen readers something to read; for an announcement keep a StatusMessage in the page. ChatComposer: a hidden description says how it sends, for keyboard or touch (`hint`, `touchHint`). Pagination: a gap says "more pages" (`texts.gap`).
- TreeView: `density="compact"` (class `jn-tree--compact`) for long trees in side panels: smaller text, a narrower indent and rows at the 24px minimum target instead of 44px.
- Docs: the components page has a row of group chips (Forms, Charts, Layout and so on). Pick one or more to see only those groups; the choice is kept in the URL as `?group=`. The count is announced once typing pauses.

## 0.49.1

- Calendar: the chosen day, hover and pressed surfaces are drawn inside the cell like today's ring (36px circles in the 44px target), so a chosen day beside today no longer touches it (closes #214). If your CSS set `background` on `.jn-calendar__day`, set `background-color` instead, or the circle fills the whole cell again.

## 0.49.0

Headings in running text hold together, shadows in the theme's ink, and a rule on the optical size of round shapes (closes #210, #211).

Breaking, and how to move:

- Headings (h1 to h4) inside `.jn-root` have a line height of 1.25 (`--jn-leading-heading`) instead of the body's 1.55. Components with their own title line height (Dialog, Card, ConsentBanner) are unchanged; ErrorSummary's and ListGroup's titles take the new value. To keep the old spacing, set `h1, h2, h3, h4 { line-height: var(--jn-leading-body) }`.
- `--jn-shadow-raised` is tinted with each theme's light ink at the same 18 % (a blue-grey shadow in the blue theme; dark mode and contrast stay black). A shadow you set on `:root` now loses to `:root[data-theme]`: set it there, or later in the cascade, to keep your own. Screenshots of raised surfaces change.

- Typography: the larger the text, the smaller its line height (body 1.55, headings 1.25, large titles 1.1), with Material's type scale as the source.
- Icons: round shapes are drawn a little larger than square ones to look the same size (Material keylines). The Solar icons and the native radio and checkbox already follow it, so nothing else changes.
- Themes: `createTheme` and `npm run theme` tint the shadow the same way; the DTCG exports carry the tinted light shadow.

## 0.48.0

Heatmap with presets and a free matrix, Autocomplete, a pulsing Skeleton, tooltips in the line chart, components grouped in the docs, theme corners and a calmer ErrorSummary (closes #83, #197, #198, #200, #201, #202, #203, #204, #205, #206, #207, #208).

Breaking, and how to move:

- YearHeatmap is deprecated and stays until 0.49: use `<Heatmap preset="year" current={today}>` (Jinja: `Heatmap(label, preset="year", current=today, year=...)`). YearHeatmap still works and draws that Heatmap. Its markup changed with it: cells carry `data-key` instead of `data-date`, the header cells are `.jn-heatmap__column` (was `__month`) and the row labels `.jn-heatmap__row` (was `__weekday`), and the caption text sits in `span.jn-heatmap__title`. Selectors and tests that read these move to the new names.
- `css/components/year-heatmap.css` is now `css/components/heatmap.css`; import that file instead (`joinery.css` already does).
- enhance.js: `joinery:select` on a heatmap gets the cell's key (for the year and month presets still the day as `YYYY-MM-DD`).
- LineChart: the plot is no longer `aria-hidden` as a whole; it holds a slider (`.jn-chart__track`, role slider) that reads each point, plus a guide line, a dot and a tooltip. CSS that hid or targeted the plot's children checks the new parts.
- Tabs and SegmentedControl: the selected option is no longer bold (the width no longer jumps); the bar and the surface show it.
- ErrorSummary: a soft surface with an error bar at the start edge and an error icon, text in ink. Screenshots of it change.
- Themes: `contrast` has sharp corners and `pencil` round ones (`corners` in a theme: `sharp`, `slight`, `round`). Screenshots of those themes change.
- Kbd and the CommandMenu footer write ↩ with a text-style selector (U+FE0E), so it is not drawn as an emoji on an iPhone; tests that compare the text add it.
- Registry: every component needs a `group` (Actions, Forms, Choosing, Navigation, Feedback, Overlays, Content and data, Charts, Layout); check-registry fails without one.

- Heatmap: a table of cells whose level is a dot that grows with it. Presets lay out time: `year` (weekdays × weeks), `month` (a calendar page), `week` (days × hours), `day` (hours × quarter hours) and `years` (years × months), counting leap years and month lengths in UTC; without a preset, rows and columns are free labels and keys are `row/column`. One Tab stop, arrow keys by date or by cell; Home, End, PageUp and PageDown stop at the nearest shown day; a focused cell is never hidden under the sticky row labels. `--jn-heatmap-ground` sets the surface behind the labels inside a Card or Dialog.
- Autocomplete: a text field with suggestions that keeps any text typed (places, earlier searches). The typed part of each suggestion is quieter, so what it adds stands out; accents are ignored when filtering and marking. While nothing matches, the list is hidden and not expanded, and Escape clears at once.
- Skeleton: the blocks pulse twice (about 3 seconds), then stay still; nothing moves under reduced motion.
- LineChart: hover, tap or arrow keys show the exact value and label of each point in a tooltip; Escape hides it.
- Docs: components are grouped in the site menu, the docs index, the README and the gallery. Skip link, empty StatusMessage and closed Toast examples have a button that shows them.
- Table: the sort arrow is no longer an emoji on an iPhone.
- TextField: date and time fields no longer overflow on an iPhone; a read-only field shows as a value on the soft surface, without the field's edge (an error keeps its red edge).
- `highlightMatches(container, query, { fold: true })` ignores accents as well as case.
- Development: the screen-reader tests' `plist` dependency is lifted to 5.2 through an npm override (advisory GHSA-rwwr-mcmf-whxp, published today); nothing shipped uses it.

## 0.47.0

Accordion, pictures in fixed ratios, ratings, a tree, two panes to resize, a chat, and today's ring in the Calendar (closes #179, #180, #181, #182, #183, #184, #187, #188, #189, #190, #191, #192, #193, #194, #195, #196, #199).

Breaking, and how to move:

- Kbd renders one `jn-kbd__key` per key inside `jn-kbd__keys` instead of one text; tests or CSS that read the shortcut text ("Ctrl+K") read the keys instead.
- Accordion has no `exclusive` prop: a `name` alone makes it exclusive.
- Calendar: today's ring is now a `::before` circle inset by `--jn-space-1` instead of an outline on the day. If your CSS styled the outline of `.jn-calendar__day[aria-current="date"]`, style its `::before` border instead.
- Registry examples can give a `context`: the HTML the docs place them in, with `{example}` where the component goes (an icon beside its label).
- Registry examples can give their child element attributes (`"child": { "tag": "img", "attrs": { ... } }`); renderers that read examples need to pass them on.

- Accordion: Disclosures stacked with one shared line between them; several open at once by default, one at a time when it has a `name` (the HTML name attribute, no script). Reports `{ index, open }`.
- AspectRatio: a box with a fixed ratio (`1/1`, `4/3`, `3/2`, `16/9`, `3/4`, `9/16`) as a class, so a strict CSP holds; pictures inside are cropped, never stretched.
- ImageGrid: pictures in even rows, one ratio, optional captions, as many columns as fit, loaded lazily.
- Rating: stars as a radio group with the number under each star, or read-only as one picture read as "4.3 of 5". Filled and empty stars differ in shape.
- TreeView: the WAI-ARIA tree (one Tab stop, arrows move, open and close, Enter selects, letters jump), right to left aware, selected shown by surface and an accent bar.
- SplitPanels: two panes and a window splitter moved by pointer, arrows, Home and End; Enter or a plain click shrinks the first pane and puts it back. Below 40rem the panes stack.
- ChatLog and ChatComposer: messages in a `role="log"` with every author named, own messages at the end side; a composer where Enter sends, Shift+Enter adds a line, nothing is sent while an input method composes, and the field grows with its text.
- Dialog: a close button (✕) in its corner, named by `closeLabel` ("Close"), so there is always a visible way out on touch screens. `closeLabel={null}` leaves it out; ConfirmDialog does, as its Cancel is the way out.
- Kbd: each key is a compact keycap (`jn-kbd__key`), close together without "+"; `shortcutKeys()` and `jn_shortcut_keys` list the keys.
- HoldButton, the context Menu's area and a Tooltip's trigger: a long press on an iPhone no longer starts text selection or the callout.
- FileUpload: a failed file shows its reason and Retry on one row, Retry at the end, without extra space around it.
- Checkbox and RadioGroup: the box and the circle sit centered on the label's first line at every text size (they sat about 2px high).
- Calendar: today's ring is even all around and keeps a gap to the chosen day beside it (it looked uneven in Safari).
- Docs: four sample pictures for the picture examples, and links in previews no longer lead to missing pages: a click stays in the preview and says where the link would go in an app. Preview frames grow when a list or menu opens, so an open Combobox is no longer cut off. A dialog or CommandMenu that closes after use says what happened and can be shown again.

## 0.46.0

Separator, keyboard shortcuts in text, a toolbar of toggles, three small charts, OKLCH lightness steps and clearer docs examples (closes #25, #118, #176, #177, #178, #185).

Breaking, and how to move:

- Every registry example needs `shows`: one sentence on what it demonstrates. check-registry fails without it; all 128 examples have one.

- Separator: a thin line between groups, decorative by default (`role="none"`), a real `role="separator"` with `decorative={false}`, upright with `vertical`.
- Kbd: a shortcut in running text, written with Mod and shown per platform (⌘K or Ctrl+K), the signs hidden from screen readers, which hear the keys in words (`speakShortcut()` in `behaviors/shortcut.js`, `jn_speak_shortcut` in Jinja).
- ToggleGroup: a toolbar (`role="toolbar"`) of toggle buttons that are each on or off, one Tab stop, arrow keys inside, `{ separator: true }` between groups. One choice of several stays a SegmentedControl.
- BarChart, LineChart, Sparkline: one series each in the accent, drawn with SVG attributes (no style attributes, so a strict CSP holds). Bars start at zero with labels and values written beside them; the line chart has a required summary, its range at the edges and the values in a table behind "Show data"; the sparkline is word-sized with its trend in words.
- Color: the two token tiers are written down (theme files hold the values, `--jn-color-*` is what components use), and a test keeps every theme's neutrals a scale in OKLCH lightness, paper to ink.
- Mark: `highlightMatches(container, query)` in `behaviors/highlight-matches.js` paints search matches with the CSS Custom Highlight API, without adding elements.
- Docs: each example says what it shows under its heading, the code waits behind "Show code", phone layouts (Table rows as cards, BottomBar) are previewed at phone width (`viewport: "phone"`), and the stacked Table example now sorts.

## 0.45.0

Toasts above the bottom bar, type and color budgets, a landing page pattern and table density (closes #128, #137, #150, #151, #152).

Breaking, and how to move:

- `.jn-root a` became `.jn-root :where(a)`: the page-wide link style no longer outweighs a component's own class, so a link with `jn-button` now looks like a button, and the links of NavRail, BottomBar, AppBar, Breadcrumbs and Drawer show their own quiet color for items that are not current (the ErrorSummary's underline is now in the error color), as their CSS always said. Your own link rules win more easily too; if one relied on losing, give it a class.
- `ul` and `ol` with `jn-stack`, `jn-cluster` or `jn-grid` lose their bullets and indent. Keep `role="list"` on them, as Safari drops the list role without bullets.

- Toasts rise above a BottomBar: the bar sets `--jn-bar-room` on the page, and UndoToast, Toast and ToastStack add it to their distance from the bottom. The focus scroll padding uses the same height.
- One primary action pattern: at most one floating action button, and toasts never over a bottom bar or floating action. Copy check: "successfully" (write the result instead).
- Card: a rule that pictures are cropped (`object-fit: cover` in a box with a fixed ratio), never stretched.
- Typography: about three type sizes per screen, as a rule of thumb; a test keeps every component at three sizes or fewer.
- Elevation: `.jn-scrim` and `.jn-scrim__text` for text on photos, a dark fade with eased stops (example in START.md).
- Color: the 60/30/10 split as a rule of thumb for themes: the accent is a budget. No automatic check, as only the page knows its area.
- Landing page: a new pattern for product pages (hero with one primary action, features, prices as a Table, questions as Disclosures, closing action, footer), with an example page in every theme. Pattern examples get previews on the docs site, and the copy, period and HTML checks now run over them too.
- Table: `density` ("compact", "default", "comfortable") changes the cell padding; `stack` shows each row as a card below 40rem of the table's width, with explicit table roles so screen readers keep the column names.

## 0.44.0

Icons, an agent bridge, a year of days and a calendar (closes #135, #149, #161, #162; refs #154).

Nothing breaking.

- Icon: 38 recommended icons from Solar Linear (CC BY 4.0, credit in START.md), the same paths in React, Vue, Svelte and Jinja (`jn_icons`); `npm run icons` rebuilds them from `@iconify-json/solar`.
- Agent bridge: `createAgentBridge({ root, allow, confirm })` in `behaviors/agent.js` lists the controls on a page (`snapshot()`) and acts through the real ones (`act(ref, action, value)`), so an AI agent goes through the same checks a person does; secrets and everything in `[data-agent-private]` read as "(hidden)", disabled controls and controls behind an open modal dialog refuse, `data-agent-confirm` asks first and checks again after the answer. A Combobox is typed into, then its option clicked.
- YearHeatmap: a year (or part of it) of days, a week per column, each day a button named with its date and level, shown as a dot that grows with the level; one Tab stop, arrow keys, PageUp and PageDown by month.
- Calendar: one month to choose a day, following the APG date picker keys (arrows, Home, End, PageUp and PageDown, with Shift by year), with today, the chosen day, marked days (a dot, read as "has entries"), min, max and disabled days; `month` reports each month shown. The date input pattern now points to it.
- Calendar math shared by both in `behaviors/calendar.js`, and in Python as `jn_year_weeks`, `jn_month_weeks`, `jn_calendar_month`.
- New status `preview`: built and tested automatically, waiting for the manual keyboard and screen reader run before `stable`. Calendar and YearHeatmap start there.
- License: `@codecaros/joinery-core` and the Python package are now `MIT AND CC-BY-4.0`, because they ship the Solar icon path data; the credit is in their LICENSE and README.
- Screen reader tests: NVDA is brought back from Chrome's address bar before each page, and Chrome starts without first-run and translate prompts.

## 0.43.0

States, phones, copy, edge cases and visual regression (closes #81, #82, #100, #124, #125).

Breaking, and how to move:

- Hover styles only apply on devices that can hover (`@media (hover: hover)`). On touch screens a tapped item no longer stays highlighted; if you relied on hover there, use the pressed (`:active`) or selected state.
- Hovered controls now have a pressed state: the soft surface for items and secondary or danger buttons, darker for primary buttons, a thicker underline for links, quiet buttons, breadcrumbs and cards. On desktop, pressed items mostly look like hovered ones. They also set `touch-action: manipulation`, which turns off double-tap zoom on them.
- A timeline block now widens to its whole label on any focus, also after a click or tap, not only on keyboard focus.
- Contributors: every interactive component in the registry needs the `interaction` field, and the copy check runs over the registry and the hand-written docs; `npm run check` fails without them.

- States: a new foundation. Every interactive component names its eight states (default, hover, focus, active, disabled, loading, error, success) in the registry field `interaction`, shown on its page; `npm run check` fails when one is missing, when `:hover` sits outside the hover media query, when a hovered control has no `:active` rule, or when a pressed control keeps the browser's tap flash.
- Phones: a test keeps every input, select and textarea at 16px or more; TextField rules and examples for email (type=email, autocomplete=email), numbers that are not amounts (inputmode=numeric) and `enterkeyhint`; the carousel pattern snaps one slide at a time (`scroll-snap-stop: always`).
- Edge cases as scenarios: a busy submit button sends its form once (double click, Enter twice), names keep apostrophes, accents and other scripts, email keeps capitals, checkFiles accepts typeless HEIC photos for `image/*` by their ending; rules for time zones (date input) and a failed request after an optimistic update.
- Copy: a new foundation with checks for filler words, stock lines, template residue and button labels that name no action, over the registry and the hand-written docs.
- Visual regression: CI job `visual` photographs every example of the base branch and the pull request in every theme, light and dark, and fails on a change unless the pull request has the label `visual change`.

## 0.42.0

Fixes from the critic's whole-repo review (closes #165, #166, #167, #168, #169, #170).

Breaking, and how to move:

- A context-menu area (Menu with `context`) is now a tab stop with role=group and aria-keyshortcuts="Shift+F10". If the area already holds its own focusable row, nothing else changes; if you relied on it not being focusable, put the menu around a smaller element.
- Svelte 5.0 to 5.15 is no longer supported: update to 5.16 or newer.
- Disabled and read-only fields look different (faded, soft surface). If you styled them yourself, check that your rules still win.
- Menus, lists, the drawer, the bottom sheet and dialogs always keep room for a scrollbar (dialog and sheet on both edges). With classic scrollbars they are a little wider inside; set `scrollbar-gutter: auto` on them to opt out.

- enhance.js and auto.js: components taken out of the page are destroyed, so their listeners (some on document) go with them; a moved component stays wired. Behavior scenarios now count NumberField's change events in every integration.
- Right to left: a context menu opens at the pointer, view transitions slide toward the reading direction, and the drawer keeps clear of the right-hand safe area.
- Keyboard: a context-menu area is focusable (role=group, named by the menu's label) and opens with Shift+F10 or the context-menu key; Table sorting has a keyboard scenario.
- Disabled and read-only: fields, checkboxes, radios and sliders get a disabled look; the faded look is one token, `--jn-opacity-disabled`; no hover on disabled fields; GrayText in forced colors; read-only fields sit on the soft surface.
- Scrollbar gutter: lists, menus, drawer, bottom sheet and dialog reserve their own; with jn-root on an inner element, add `html { scrollbar-gutter: stable }` yourself.
- Svelte peer range is `^5.16.0` (class lists as arrays need it). Parity keeps dropping whitespace between tags, now with the reason written down.

## 0.41.0

Password field, clear button, activity glyph, toast stack, button icons, dark paper (closes #84, #129, #136, #160, #163).

- New components: PasswordField (Show / Hide button whose text and name change together, a status says whether the password is visible, hidden again on submit, autocomplete current-password or new-password), ActivityIndicator (waiting, running, done, failed: ring, dots, check, cross, each named), ToastStack (several confirmations, at most three shown, the rest waiting, one countdown each).
- TextField: `clearLabel` ("Clear {label}") adds a clear button in the frame, shown while there is text; it empties the field as typing would and puts focus back. To copy a value, put a CopyButton beside a read-only field.
- Button: an icon and its text inside the label stay in one row with the button's gap (#163).
- Themes: the csv theme's dark paper is a navy near-black instead of #000000; a test keeps every theme but contrast off pure black.
- Icons: `jn-icon--optical` moves an asymmetric glyph (play, send) an eighth of its size toward its open side, mirrored right to left.
- enhance.js: NumberField no longer sends joinery:change twice per change; a second enhancer on the same element adds to the first one's get, set and destroy instead of replacing them (part of #165).

## 0.40.0

Avatars, layout primitives, number field and input group, right to left, Windows paths, no layout jump from the scrollbar (closes #99, #115, #116, #117, #155, #159).

- New components: Avatar and AvatarGroup (initials when the picture is missing or fails, one name per person, "+n more"), NumberField (type=number between − and + buttons that stay within min and max, unit in the frame, the new value said in a status, arrow keys for keyboard users).
- AvatarGroup renders nothing for an empty list and keys people by position, so two people with the same name work; the "+n" tile grows instead of clipping.
- Layout primitives' `--jn-gap` and `--jn-grid-min` no longer inherit, so nested primitives keep their own defaults.
- TextField: `prefix` and `suffix` ("€", "https://", "kg") in the field's frame, read with the input. Inline buttons in the frame follow in #160.
- Layout primitives in `layout.css`: `jn-stack`, `jn-cluster`, `jn-grid` (collapses to one column on a phone), `jn-container`, gap classes `jn-gap-1` to `jn-gap-6`.
- Right to left: a `physical-sides` check forbids left/right in component CSS outside two allowed files; the reflow test also runs right to left, and mirror checks cover ProgressLine, ToggleSwitch, Breadcrumbs, Timeline and Tabs.
- Base: with `jn-root` on `<body>`, the root keeps the scrollbar's room (`scrollbar-gutter: stable`), so the page no longer jumps sideways when it starts to scroll. With classic scrollbars a short page is a scrollbar narrower; opt out with `html { scrollbar-gutter: auto }`.
- Windows: build and test scripts use `fileURLToPath` instead of `URL.pathname`; a portability test keeps it so.

## 0.39.1

Docs fixes (closes #156 and closes #157).

- README: the screenshots were from 0.3.0. New light and dark pictures of the current gallery, taken by `npm run screenshots` (`scripts/screenshots.mjs`); the release steps name it.
- Elements page: the kind filter now sits level with the search input instead of its hint, and is as tall as the input; a site test keeps it there. On phones it moves below the hint.

## 0.39.0

Screen reader tests (closes #133).

- Guidepup's virtual screen reader reads every registry example, open and closed, in React, Vue, Svelte and Jinja (`tests/behavior/screen-reader.test.js`). The test fails when the four announce something different or when a control has no name. What it heard is committed per component in `docs/screen-reader/<id>.md` and shown on each component's docs page under "Screen reader".
- Real screen readers: a new workflow runs NVDA with Chromium on Windows and VoiceOver with WebKit on macOS over twelve key examples of the docs site (`tests/screen-readers/`). Every control the virtual screen reader names must be announced; the spoken logs are uploaded. It reports and does not block pull requests yet.

## 0.38.0

Tabs, RadioGroup, field widths, token-only checks and clearer component pages (closes #86, #87, #94, #95, #111).

### Added

- `Tabs` after the WAI-ARIA APG tabs pattern: tablist, tabs with `aria-selected` and `aria-controls`, panels labelled by their tab, roving tabindex, ArrowLeft/ArrowRight (swapped in right-to-left), Home and End, automatic or `activation="manual"`. Every panel stays in the page, hidden when not selected. Rich panels through `panel` (React function, Vue scoped slot, Svelte snippet, Jinja macro). Keyboard logic shared in `behaviors/tabs.js`; in forced colors the selected tab keeps a Highlight underline.
- `RadioGroup`: a fieldset whose legend asks the question, native radios (the browser's arrow keys), hint and error under the legend describing the group, 24 px targets. The first radio carries the group's id, so an ErrorSummary link lands on it.
- `width` on TextField and Select: `"xs"` (about 5 characters), `"s"` (10), `"m"` (20) or `"full"` (default). Set in `ch`, never wider than the field; after GOV.UK's text input widths and Baymard's research on field length.
- Typography, Space and Elevation checks: `font-size` only from `--jn-text-*` (or `inherit`, `1em`, the field's `max(var(--jn-text-m), 1em)`), spacing only from `--jn-space-*` (1–2px nudges allowed), `box-shadow` only `--jn-shadow-*`, `none` or an inset line; at most two shadow tokens. The Typography page counts the font sizes the CSS uses (4 of 4).
- Token `--jn-shadow-raised` (DTCG type `shadow` in the token export).
- Registry field `attributes`: the part that receives other attributes, shown on every component page and checked for every component in all four integrations by `parity.test.js`.
- Status definitions (stable, planned, deprecated) in the docs index and on the site; every page links its status there.
- CONTRIBUTING.md: setup, the smaller test loops, how to add a component, issue, PR and label rules.

### Changed

- Component pages (docs and site) put usage first: when to use, examples, import, props (with where other attributes go), events and state, then accessibility, rules and behavior, then relations, anatomy, tokens and sources.

### Breaking (visible)

- Dialog and UndoToast share one shadow, `--jn-shadow-raised` (0 16px 48px, black at 18 %). UndoToast's shadow is larger than before, and in dark mode the shadow is dark instead of a light glow from the ink color. Migration: none needed.
- ListRow's state tag uses `margin-block-start` instead of `margin-top` (no visible change in left-to-right).

## 0.37.0

Primary sources everywhere, Enter that belongs to an input method, and an error summary for forms (closes #145, #146, #147).

### Added

- `ErrorSummary`: after a failed submit, every problem of the form as a link to its field, first in `main` above the `h1`. It takes focus when it appears (also for one error), a link focuses its field and scrolls the label (or a short group's legend) into view; `attempt` moves focus back on every further failed submit. React, Vue, Svelte and Jinja; the vanilla behavior is `behaviors/error-summary.js` and `enhance.js`.
- Forms pattern: check on submit, not on blur or while typing; keep every answer; `novalidate` when the page shows its own messages; how an error message is worded; ignore spaces and dashes in numbers. After GOV.UK's validation pattern and NN/g's error-message guidelines.
- `behaviors/keys.js` with `isComposing()`, and a Keyboard and access check (number 5): a file that acts on Enter in a keydown must also test `isComposing`.
- Source kind `article` for a practitioner's article or a summary of other sources. A `lead` may have no URL; docs and site show its title without a link.

### Fixed

- Combobox and CommandMenu (all frameworks and Jinja) ignore Enter, the arrows and Escape while an input method composes, so confirming Pinyin or kana characters no longer picks an option or runs a command.

### Changed

- Every rule that had a source cites the primary sources directly (WCAG, WAI-ARIA, MDN, NN/g, GOV.UK, OWASP, Android, Apple, laws and rulings). 76 intermediate sources are gone, 46 direct ones are new; two rules that rested only on our own reading (LoadMore as the middle way, sliders for approximate values) now say so as own assessment. The check rejects unknown source kinds and sources without an https URL.

## 0.36.0

CSS side of the critic's audit (closes #140).

### Breaking (visible)

- CommandMenu and Menu labels and FileUpload file names wrap instead of being cut with "…", so long ones make their row taller. Migration: none needed; if a fixed-height layout depends on one line, shorten the texts.
- StatusTag's live dot pulses at `--jn-motion-loop` (1.2 s, was 1.4 s).
- A Timeline block widens to its whole label while hovered or focused and then sits above its neighbors.
- Button's hover change is instant (no `filter` transition).

### Changed

- Motion: Button no longer transitions `filter` (only `scale` moves); the motion check now also catches transitions on `filter`, `backdrop-filter` and `box-shadow`.
- ActiveFilters' remove button is a full 24 px high (WCAG 2.5.8), it was 22.
- No more cut-off text that can't be read: CommandMenu and Menu labels and FileUpload names wrap; a short Timeline block widens to its whole label on hover and focus.
- New tokens instead of one-off values: `--jn-size-border` (2px), `--jn-size-mark` (3px edge of the current item), `--jn-size-dot` (8px), `--jn-size-rail` (88px), `--jn-size-blur` (6px), `--jn-motion-loop` (1200ms). Used by Badge, BottomBar, Button, Card, Dialog, Disclosure, Drawer, Mark, NavRail, ProgressLine, StatusTag and Timeline. StatusTag's live dot now pulses at `--jn-motion-loop` (was 1.4s).
- Right to left: Button's busy line, CodeBlock's bar, Combobox, CommandMenu and Menu active edges, Disclosure's chevron, HoldButton's fill, Mark's edge, NavRail, ProgressLine's fill, Timeline ticks and UndoToast use logical properties or a `:dir(rtl)` variant.
- Jinja prop names are the registry's camelCase names everywhere, as the Python README said (GUIDELINES said snake_case). RangeSlider's `low_label`, `high_label`, `to_text` and Stepper's `count_text`, `done_label` become `lowLabel`, `highLabel`, `toText`, `countText`, `doneLabel`. The old names still work and are deprecated.

## 0.35.0

Fixes from the critic's audit of the components: focus, announcements and parity (closes #139).

### Breaking

- Combobox: extra attributes (`name`, `data-*`, `aria-*`, `title`, `hidden`) now land on the input instead of the field `div`, in all four integrations; `class` stays on the field. Migration: selectors or scripts that read such attributes from `.jn-combobox` read them from `.jn-combobox__input` now; to hide the whole field, wrap it or put `hidden` on a parent.
- Vue TextField, Select and Checkbox put `class` on the field wrapper like React, Svelte and Jinja (before: on the control). Migration: styles aimed at `.my-class` as the input become `.my-class .jn-field__control` (or `.jn-check__input`).
- React Checkbox without `onChange` is uncontrolled: `checked` is its start value and later changes to it are ignored, like the others. Migration: pass `onChange` to control it.
- Tooltip's bubble takes the pointer while open (WCAG 1.4.13), so it can cover what is right under it for 150 ms after leaving. Migration: none needed; where it covers a control, move the trigger or shorten the text.

### Fixed

- Focus never falls to the page start: UndoToast's Undo sends focus back where it came from; LoadMore's last batch moves focus to the status line; ActiveFilters has a new `emptyFocus` prop for when the last filter goes (also when a server page swaps it out); un-pressing a FilterChip past the fold keeps it until the next Show more / Show fewer (and Jinja now refolds like the others); ConsentBanner's Choose focuses the first purpose in every framework.
- Announced: CopyButton's status stays in the accessibility tree while empty; CommandMenu's "No command found" status is always rendered and only its text changes; FileUpload has a status line ("2 of 3 uploaded, 1 failed", texts `summary` and `failedSummary`); a flagged StatTile says `flagLabel` ("Needs attention") to screen readers.
- HoldButton no longer captures the pointer, and a finger sliding off cancels, so sliding away to abort works on touch.
- Tooltip can be hovered (WCAG 1.4.13): leaving hides it after 150 ms, coming back or moving onto the bubble keeps it.
- RangeSlider: when both thumbs meet at the top, the low one comes up so the pointer can move it.
- Combobox's active option keeps an outline in forced colors; CodeBlock's scrollable code is a named region.
- Jinja parity: `open=true` opens Dialog, BottomSheet, ConfirmDialog, Drawer and Popover at once (all four integrations render `data-open`); ThemeSwitch's `storageKey`, CommandMenu's `emptyText` and ConsentBanner's `texts.save` now reach the script; CopyButton and CodeBlock with partial `texts` no longer write an empty status.
- Attributes: Combobox puts extra attributes on the input and the class on the field; Vue TextField, Select and Checkbox put `class` on the field like the others; React Checkbox without `onChange` toggles on its own like the others; Vue FilterBar follows later changes to `sticky`.
- New text props instead of hard-coded English: ListRow `progressLabel` ("{title}: progress"), Timeline `rangeLabel` ("{start} to {end}").
- ListSummary no longer starts with "·" when there are no items.
- `progressLabel` and `rangeLabel` fill every placeholder and keep `$` in titles as typed (JS replacement patterns matched Jinja's output only by luck).
- CommandMenu rendered with `open` opens at once in Jinja too (`data-open`).
- After a server swap (htmx `outerHTML`), LoadMore's focus finds the new status line, and ActiveFilters sends focus to the new group's first remove button when filters are left, `emptyFocus` only when none are, and nothing when focus wasn't in the group.
- Every interactive component now has a keyboard scenario (Button, ActiveFilters, AppBar, Breadcrumbs, Card, CodeBlock, ConsentBanner, CopyButton, FilterChips, LoadMore, Pagination, Select, Stepper, UndoToast).
- Registry: Dialog says to always give a closing button (APG); Tooltip cites WCAG 1.4.13; rules whose source didn't say them are own assessment now (links vs buttons in BottomBar and NavRail) or cite the right one (ListGroup: WCAG 2.4.4; FileUpload: no OWASP for a UI rule).

## 0.34.1

Fixes from the critic's audit of tooling, checks and docs (closes #138).

- Security: `joinery.setup(env)` now always escapes the props of the `joinery/` macros, whatever the host app's autoescape setting. Before, a bare `Environment()` or a Flask app rendering a non-.html template put user text from props into the page raw (XSS). Content passed in a `{% call %}` block is the calling template's own output, so that template must escape too: `setup()` now warns when the environment escapes nothing, and the Python README says what to set for Flask. `packages/python/tests/test_setup.py` covers it. If you keep a persistent Jinja bytecode cache, clear it once.
- Breaking for a template that doesn't escape: an HTML prop built there (a dialog's `actions`) is now escaped; wrap it in `Markup(...)`, or let the template escape.
- Release: the publish job installs PyYAML, which `npm run verify` needs; every release would have failed before `npm publish`. CI and release install the Python tools from hashed requirement files in `.github/python/` (the wheel is built without isolation, so its backend, hatchling, is hashed too), and Dependabot keeps them current.
- The docs site's CSP no longer allows inline styles (`style-src 'self'`). Swatches get their color through the CSSOM, the theme maker uses a constructed stylesheet. The site check now opens every compare page and records CSP violations in every frame, so a style attribute anywhere on the site fails CI (axe's own measuring styles don't count).
- The docs site deploys only after CI passed on main, and only the commit that is still the tip of main.
- `check-registry`: the source checks (HTML sinks, style attributes, unsafe links, div handlers, tabindex, alt) also scan the Jinja macros and the behaviors, and `|safe` and `Markup(` count as HTML sinks. Only comments that start a line are skipped, so a "/*" in a string can't hide code. The export and anatomy checks match whole names, not substrings; an anatomy part only for scripts says `"hook": true`. A rule without a `sources` key fails.
- Gherkin: steps match accessible names whole ("Save" no longer passes for "Save draft"), while "there is no X named" still fails on any name that contains the text; the FilterChips and HoldButton scenarios now name their buttons in full. `Rule:` blocks and `Scenario Outline` fail loudly instead of not running.
- `forced-colors.test.js` runs for Jinja too.
- Registry: Accessibility says what axe really covers (four integrations, every theme); the HoldButton keyboard rule no longer cites a source that doesn't state it; `wcag-focus` merged into `wcag-focus-visible` (the id `wcag-focus` is gone from `graph.json`).
- Docs: GUIDELINES names the checks that really enforce Strict CSP, Motion and Forced colors; AGENTS.md, README and START.md say four integrations, every theme and the Node versions CI really runs.

## 0.34.0

Typed design tokens (closes #123).

- `tokens/tokens.json` gives every token a `$type` (on the group, or on the token in the mixed groups icon and motion), as the Design Tokens Format Module 2025.10 defines them: color, dimension, fontFamily, fontWeight, duration, cubicBezier, number.
- `npm run docs` writes `packages/core/design/<theme>/light.tokens.json` and `dark.tokens.json`: one valid 2025.10 file per theme and scheme, with colors as sRGB objects (hex fallback, alpha where the theme has one), sizes and durations as value and unit, and the custom property each token becomes in `$extensions`. Style Dictionary, Terrazzo or a Figma variables import can read them. The Python wheel ships them next to DESIGN.md.
- Left out and named in each file's description: `icon-size` (1.25em; the format allows only px and rem) and colors a theme sets to `transparent`.
- `tests/dtcg.test.js` validates every file against the format's rules, checks that only those tokens are left out, and fails when a checked-in file is out of date.

## 0.32.0

Agent-readable joinery (closes #122).

- `DESIGN.md` in the format of the Google Labs spec (version alpha), generated by `npm run docs` from the tokens and the registry: colors with light and dark values, typography roles, radius, spacing, motion, a few component tokens, and prose sections with the foundation rules, every component with when to use it, and the anti-patterns as Do's and Don'ts. The root file is the plain theme; `@codecaros/joinery-core` ships one per theme in `design/<theme>/DESIGN.md`, and the Python wheel in `joinery/static/design/`. Design skills that look for a DESIGN.md at the project root now find joinery's decisions instead of inventing a look.
- It states the modes joinery serves, Operate and Read, and that a Persuade page (a landing page) needs its own art direction.
- `skills/joinery/SKILL.md`, an agent skill for projects that use joinery: which component fits which job, the rules that are easy to break, and a check for raw values.
- `tests/design-md.test.js` fails when a DESIGN.md is out of date, when its front matter does not parse, when a section is out of order or a reference does not resolve, and when the skill names a component that does not exist. CI installs PyYAML for the parse check.
- Typography no longer says headings use negative letter spacing; the anti-pattern list already forbade it.

## 0.31.1

Start here (closes #93).

- `START.md`, also on the docs site as "Start here" (first in the navigation), goes from an empty folder to a running page with React, Vue, Svelte 5 and FastAPI with Jinja. Each quickstart was run in a fresh Vite or FastAPI project. Until the first release on npm and PyPI, it shows how to install the packages from the repository.
- Compatibility: the supported and CI-tested versions of the frameworks, Node, Python and Jinja; the browser baseline, with the two features that are only enhancements; server rendering and a strict Content Security Policy.
- Versions: what patch and minor mean while joinery is 0.x, and where breaking changes are listed.
- `tests/start.test.js` checks that START.md imports only components and templates that exist, and that it states the peer versions the packages declare.
- The README points to START.md instead of examples that used undefined functions.

## 0.31.0

API checks (closes #98).

- `tests/api.test.js` reads props, defaults and events from the React, Vue, Svelte and Jinja sources (`scripts/api-lib.mjs`). It fails when a prop exists in one framework only, when a default differs, when the registry states another default, or when an event is missing in one integration or in `enhance.js`. Meant differences are listed with their reason.
- Every component now says who holds its state: the registry field `state` is `none`, `own`, `controlled` or `both`, and each component page explains it.
- `npm run check` enforces CSS isolation: every selector in a component file starts at a `.jn-` class, or at `:root` only to react to a component or a theme.
- ThemeSwitch: the registry now states the default `storageKey`.
- Disclosure reports `toggle` (open or not) in all four integrations, so an app can follow it: React `onToggle`, Vue `@toggle`, Svelte `ontoggle` (or `bind:open`), `joinery:toggle`.

## 0.30.0

Combobox, and two Claude Code subagents (closes #114, #126).

- `Combobox`: a text field that filters a list of options as you type, after the APG combobox with a listbox popup. Focus stays in the field, and the active option is `aria-activedescendant`. ArrowDown and ArrowUp open the list and move through it, wrapping. Alt+ArrowDown only opens the list, Enter picks an option, and Escape closes the list or, once closed, clears the text. Leaving the field shows the chosen label again.
- A status line (`role="status"`) says how many results there are, that nothing matched, or that results are loading. The list also shows "No results" and "Loading…".
- `multiple`: the chosen values are chips above the field, and each chip is a button that removes its value. Picking an option toggles it and leaves the list open. Backspace in an empty field removes the last value.
- `filter={false}` with `search` and `loading` lets the app load options itself. In `enhance.js`, `el.joinery.set("options", […])` replaces them, and `joinery:search` reports the text.
- `.claude/agents/critic.md`: an adversarial reviewer on Opus that checks a diff against GUIDELINES.md before a commit. `.claude/agents/explorer.md`: a file finder on Haiku. AGENTS.md and the definition of done in GUIDELINES.md now name the critic.

## 0.29.0

Menu (closes #113).

- `Menu`: a button that opens a list of actions, after the APG menu button. Enter, Space or ArrowDown open it on the first item, ArrowUp on the last. Arrow keys wrap, Home/End jump, and a letter moves to the next item that starts with it. Enter, Space or a click picks an item (`select` with its value), closes the menu and gives focus back. Escape and Tab close it.
- Items can carry a shortcut (shown as `kbd`, set as `aria-keyshortcuts`), be destructive (error color) or disabled (greyed and skipped, never removed). Groups have a small heading and `role="group"`; separators are `role="separator"`.
- `context`: the same list as a context menu on its children. It opens at the pointer on a right click, a long press on touch, or the context-menu key, and stays inside the window.
- Built on the native popover, with shared behavior in `behaviors/menu.js`. `enhance.js` wires server-rendered menus and fires `joinery:select`.

## 0.28.0

Table (closes #112).

- `Table`: a real `<table>` with a caption, `<th scope="col">` and a row header per row, numbers right-aligned in tabular figures, and optional sorting. A sortable header holds a button and the sorted cell carries `aria-sort`, ascending first, then flipping. Sorting is shared (`behaviors/table.js`, and `sort_rows` in Python), so a `sort` prop renders the same order on the server. `enhance.js` sorts server-rendered tables and fires `joinery:sort`.
- The wrapper is a focusable region named by the caption. It scrolls sideways when the table is wider than the screen, and cells don't wrap.

## 0.27.0

Highlighted, multi-line code, and three fixes from phones (closes #105, #106, #107, #108).

- `CodeBlock` highlights code by `language`: html, vue, svelte, css, js, ts, jsx, tsx, json, php, python, bash, jinja, sql and yaml (plus aliases such as typescript, py, sh, yml). The grammars are data (`behaviors/highlight-grammars.js`). One tokenizer in JavaScript and the same loop in Python (`jn_highlight_lines`) read them, so all four integrations render the same HTML, and a test compares the two on every language. Nothing is parsed as HTML, and there are no inline styles.
- Code is rendered line by line. `lineNumbers` numbers the lines with generated content that is not selected, copied or read.
- New theme colors `code-keyword`, `code-string` and `code-literal` (comments use `quiet`). They are optional in a theme file: missing ones are derived and pushed to 4.5:1 on soft and paper. The contrast theme sets its own at 7:1. `createTheme` includes them.
- Docs site: every code panel is highlighted, and the HTML examples are shown over several indented lines instead of one long line.
- TextField: `type="color"` is a swatch exactly as high as a text field. The theme maker's fields align at the top, so the color picker no longer sits lower than the hex field on phones.
- RangeSlider with one thumb: the fill starts at the very beginning of the track (the first few percent were grey).
- Tooltip on touch: a long press (500 ms) shows it, the tap that ends the press does not activate the trigger, and it hides 1.5 s later or at the next touch elsewhere. There is no system callout.
- Test normalizer: text is escaped before whitespace between tags is collapsed, so a `>` that Svelte writes unescaped in text no longer swallows a space.

## 0.26.1

Timeline on phones (closes #103).

- The timeline is a size container. Below 40rem it shows every second time label, so the labels no longer run into each other; each event still says its own time range. Below 30rem the lane name sits above its track, so the track gets the full width.
- New scenario: at 320 px no two time labels overlap.

## 0.26.0

CodeBlock and binding guidelines (closes #101, #97).

- `CodeBlock`: code with its name and a CopyButton in a bar on top, as one box. The code always gets the full width and scrolls inside the box (or wraps with `wrap`), the `<pre>` is named by the label and takes focus, the copy button says what it copies ("Copy HTML") and its status appears before it, so nothing moves. Monospace is allowed in this one file.
- The docs site uses CodeBlock for every code panel and the theme maker's CSS. On a phone the copy button used to float beside the code, narrowing it and sitting higher than it.
- `GUIDELINES.md`: Must, Should and May criteria for quality, API, design, tests and releases, and docs, each with how it is checked (CI, review, or the issue that adds the missing check), plus a definition of done. AGENTS.md and the README point to it.
- The parity test treats different but equal escaping (`&#39;`, `&#x27;`, `'`) as the same HTML.

## 0.25.2

Docs fixes from an outside review (closes #92).

- The element list in the README is generated from the registry (between `<!-- elements:start/end -->`), so it can't go stale; it was still at 11 components.
- `npm run verify` now also builds the docs site and runs its checks, as the README always claimed; CI runs it once.
- README speaks of four integrations (React, Vue, Svelte, Jinja) throughout, the React example is a complete component, and the note on JSX/`.vue` tooling says what it means.
- RELEASING.md uses `<next-version>` instead of an old version number; the Python README links the docs site; Button's accessibility line names the 24 px small size.

## 0.25.1

Found while switching unsaid to joinery (closes #89).

- `setTheme` (and with it the ThemeSwitch) turns transitions off with a constructed stylesheet instead of a `<style>` element, so it works under a strict Content-Security-Policy (`style-src 'self'`) without a console error.
- `SegmentedControl` wraps its options when the line is too short and stretches them to fill each row, so a ThemeSwitch with all five themes fits a 320 px window (WCAG 1.4.10). The separators are now 1px gaps over the line color, also in forced colors.

## 0.25.0

Range slider (closes #60).

- `RangeSlider`: one thumb (a number) or two (`[low, high]`) on one track, built on native `<input type="range">`, so keys, touch and screen readers get the browser's own slider. The thumbs cannot pass each other, each is named ("Minimum", "Maximum") inside a fieldset and reads its value with the unit via `aria-valuetext` (`format: "{value} €"`), and the values are written out below. The fill is set through CSS variables, so a strict CSP is fine. Vanilla: `enhance.js` clamps, updates the words and fires `joinery:change`.

## 0.24.0

Stepper (closes #59).

- `Stepper`: where you are in a wizard. A count line in words ("Step 2 of 4: Payment"), then the steps as an ordered list; done steps get a check mark, say "(done)" and can link back, the current one has `aria-current="step"` and a filled mark, upcoming steps are never links. In compact windows only the marks and the current name stay; the count line says the rest. Rules after Nielsen Norman Group's wizard guidelines.

## 0.23.0

The rest of what unsaid needs (closes #67, #68, #71).

- `AppBar`: the page's banner with the app name, up to a few destinations (the current one marked as the page) and room for a ThemeSwitch; starts with a `SkipLink`.
- `SkipLink`: "Skip to content", off screen until it gets focus, then the first thing on the page.
- `ListRow`, `ListGroup`, `ListSummary`: queue-like lists. A row says its state in a word, names its progress bar after the item and keeps errors and hints next to it; a group has a heading with its count and can show only the first few; the summary line counts states, with separators that are not read. New optional registry field `parent` (`"ul"` for ListRow) for components that only live inside another element.
- `Timeline`: parallel lanes on one time axis (said and shown). Every event is a button that says its time range and reports `seek` with its start; overlapping events stack, short ones keep the minimum target size, lanes differ in fill and edge, not only in color. Layout is shared by `behaviors/timeline.js` and the Python helpers, so all five renderers give the same HTML; `enhance.js` places the blocks and fires `joinery:seek`.
- Color foundation summary names all five themes.

## 0.22.0

Docs site and logo (closes #77, #78).

- `npm run site` builds a static docs site into `site/`, published to GitHub Pages by `.github/workflows/pages.yml`: an index with search and a kind filter, one page per element (live previews, rules with sources, props, anatomy, the Gherkin behavior, relations, tokens), code for HTML, React, Vue, Svelte and Jinja behind one remembered switch, a theme comparison per example, and a themes page that makes a custom theme from one accent in the browser.
- Each preview is its own page in a titled iframe, so dialogs, drawers and `enhance.js` behave as in a real page; previews follow the theme switch around them.
- The site uses joinery itself (theme switch, segmented controls, fields, copy buttons, breadcrumbs), runs under a strict Content-Security-Policy, and `npm run test:site` (in CI) runs axe-core on every page and preview, checks links and skip links, and fails on console errors.
- Logo in `brand/`: the j is built from two boards and the joint between them, the only orange piece; Archivo ExtraBold outlines, light/dark/one-color versions, app icon on its own 16-unit grid, favicons, social preview and `brand/README.md`.

## 0.21.0

Themes: several built-in ones and your own in one command (closes #75; the OKLCH part of #25).

- Each theme is a file in `tokens/themes/` with light and dark colors and an optional font. `tokens.json` keeps what each color means.
- Three new themes: `contrast` (low vision: 7:1 text, marker with an edge, Atkinson Hyperlegible or Verdana), `csv` (CSV & Co. brand: navy, amber, Archivo) and `pencil` (graphite and a carpenter's pencil red, rounded system font).
- `npm run theme -- new <name> --accent <#rrggbb>` derives a whole theme from one accent in OKLCH and lifts or lowers colors until every contrast pair passes. `behaviors/create-theme.js` (`createTheme`, `themeCss`, `CONTRAST_PAIRS`) does the same at runtime in any app; `themeCss` only accepts colors and plain font stacks.
- `npm run build` refuses a theme that misses a contrast pair, lacks a color, or sets a serif or monospace font.
- ThemeSwitch offers every built-in theme by default (`behaviors/themes.js`, Python `joinery.THEMES` / `jn_themes`). axe-core now runs in every theme, light and dark. New docs page `docs/themes.md` and guide `THEMES.md`.

## 0.20.0

The library building blocks for unsaid (closes #61, #63, #65).

- `Card`: one item with picture (16:9, 3:4 or 1:1), duration on the picture, title link, meta line, body and actions. The title is the only link; its area covers the card, body and actions stay above it. No border: it sits on the page. `jn-card-grid` lays cards out in columns.
- `FilterChips`: toggle buttons (`aria-pressed`) with optional counts, square-cornered, check mark when pressed; `visible` folds the rest behind "Show n more" and never hides a chosen chip. Values come back in the order of the options.
- `ActiveFilters`: input chips with a named remove button each and "Clear filters"; focus moves to the next remove button after a removal. Events `remove`, `clear`.
- `FilterBar`: named region for search, Select and chips, with the result count as a status message; `sticky` stays at the top and sets `--jn-filterbar-height` so focused elements scroll into view below it.
- Anti-pattern 1 now names filter and input chips as allowed, square-cornered.

## 0.19.0

First building blocks so that unsaid can be built from joinery (closes #64, #66, #69, #70, #72).

- `Select`: a native `<select>` in the TextField frame, with visible label, hint and error. React `value` + `onChange(value)`, Vue `v-model`, Svelte `bind:value`.
- `CopyButton`: copies `value` to the clipboard and says so beside the button, shown and announced; a refused copy explains how to copy by hand. Event `copy`. `behaviors/copy.js`, `COPY_TEXTS`.
- `StatusMessage`: a live line for results (`role="status"`) and errors that need action (`role="alert"`), tone shown by symbol and words.
- `Toast`: UndoToast's box without Undo, for confirmations like "Link copied". `enhance.js` handles both (`jn-toast--plain`).
- `Button` `size="small"`: 24 px high (WCAG 2.5.8 minimum), for dense rows and cards.

## 0.18.0

Drawer, Popover and Badge, from the component backlog (#31; closes #56, #57, #58).

- `Drawer`: a modal navigation drawer on `<dialog>`, sliding in from the inline start edge (from the right in right-to-left pages). Close button, Escape and a click beside it (`closedby="any"`) close it; focus goes back to the menu button. The hamburger-menu pattern now constrains it: the top destinations stay visible.
- `Popover`: a button and a layer on the native Popover API (`popover="auto"`, `popovertarget`). Light dismiss, top layer and focus return come from the browser; with CSS anchor positioning it opens below its button and flips. `open` lets the app open it, `close` reports every close. `behaviors/popover.js`.
- `Badge`: a count or a dot inside another element. Capped on screen (`99+`, `max`), the full count and its label are read as part of the element's name; nothing at 0. Square-cornered, per anti-pattern 1. `behaviors/badge.js`.
- All three in React, Vue, Svelte and Jinja (+ `enhance.js`), with Gherkin scenarios in all four, axe-core, reflow and forced-colors coverage.

## 0.17.0

Python, second part (closes #50): behavior for server-rendered pages.

- `behaviors/enhance.js`: wires the documented HTML of every interactive component with the same core behaviors the frameworks use. Components report through bubbling `joinery:<event>` events; `element.joinery.get/set` covers the state a framework would hold (open, value, loading, disabled). `behaviors/auto.js` runs it on the page and on everything added later (htmx).
- Every Gherkin scenario now also runs against the Jinja HTML + enhance.js (98 more runs), and axe-core checks the Jinja rendering too.
- So that the HTML carries what the behavior needs, all four renderers now write `data-value` on SegmentedControl options, `data-duration` on HoldButton and UndoToast, `data-delay`/`data-skip` on Tooltip when given, `data-id` and `data-keywords` on command options, `data-id` on upload rows and `data-page` on page buttons. ConsentBanner renders its purpose list from the start, `hidden` until Choose.

## 0.16.0

Accessibility, WCAG 2.2 AA (#52).

- axe-core runs over every registry example in React, Vue and Svelte, closed and open, in all four looks (plain/blue, light/dark). CI fails on any WCAG 2.0–2.2 A/AA violation.
- Fixed what it found: the running StatusTag's word was blue's accent on dark (4.0:1); it is ink now, the accent stays on frame and dot.
- Forced colors (Windows high contrast): `forced-colors.css` keeps pressed, on, filled, current and marked states apart with system colors and gives floating surfaces an edge; tested with forced colors emulated.
- Reflow at 320 px and at 200% text, checked for every example.
- Dialog, ConfirmDialog, BottomSheet and CommandMenu: new scenarios for focus in on open, Tab staying inside, and focus back to the opener on close.
- Focus not obscured: tested under BottomBar and UndoToast; both set scroll-padding while shown.
- New foundation Accessibility: which criterion is covered by which test, and what still needs a screen reader pass.

## 0.15.0

Python (#50, first part): `codecaros-joinery` on PyPI.

- One Jinja macro per component in `packages/python/src/joinery/templates/joinery/<id>.jinja`, with the same props as the other frameworks. The parity test renders every registry example with them too, so Jinja, React, Vue and Svelte produce the same HTML.
- `joinery.setup(env)` / `joinery.environment()` add the templates and Python ports of the helpers (safe_href, page_window, fill, format_bytes, shortcuts); `joinery.STATIC` holds the CSS and behaviors.
- `check-registry` requires the Jinja macro for every component; CI installs Jinja2 for it. The Release workflow publishes to PyPI with trusted publishing.

## 0.14.0

- ThemeSwitch: Light, Dark or System, and the theme (plain and blue by default), applied to the whole page in one frame and remembered in localStorage. Stored values are checked against the known ones on read. React, Vue and Svelte.
- `behaviors/theme-store.js` (readTheme, saveTheme, applyTheme) and `behaviors/theme-boot.js`, a blocking script for `<head>` that applies the stored choice before the first paint, CSP-friendly as an external file.

## 0.13.0

On npm: `@codecaros/joinery-core`, `@codecaros/joinery-react`, `@codecaros/joinery-vue` and `@codecaros/joinery-svelte` (before: `@joinery/*`, installed from a clone).

- React and Vue ship `dist/`, compiled to plain JavaScript (`npm run build`), so an app needs no JSX or `.vue` tooling for joinery. Svelte ships its sources.
- A Release workflow publishes all four packages from a GitHub release, with npm trusted publishing and provenance ([RELEASING.md](RELEASING.md)).
- `npm run set-version -- x.y.z` sets one version everywhere.
- `tests/packages.test.js`: versions, exports and tarball contents, and every example rendered from `dist/` matches the documented HTML.

## 0.12.0

- ConsentBanner: Reject all and Accept all as equal buttons of the same width on the first layer, Choose for one unchecked box per purpose, a link to the privacy policy. It sits in the page, not over it. Reports the ids agreed to.
- Pattern Dark patterns: what joinery never builds (unequal choices, harder cancelling, false urgency, confirmshaming, pre-ticked boxes), with a check against confirmshaming labels.
- Pattern Carousel: joinery offers none; the rules for when one is required (no auto-advance on phones, a pause, at most five slides, position shown).
- Disclosure: accordion rules after Nielsen Norman Group (when to group, several open by default, never hide essentials).

## 0.11.0

Security, after the OWASP Top 10:2025.

- Links from data pass `safeHref()` (`behaviors/url.js`) in NavRail, BottomBar, Breadcrumbs and Pagination: relative URLs and http, https, mailto and tel stay, `javascript:`, `data:` and the rest lose their href. Before, Vue and Svelte rendered a `javascript:` href as given.
- Strict CSP: ProgressLine and HoldButton no longer render `style` attributes; they set their custom properties through the CSSOM (`setVar()` in `behaviors/css-var.js`). ProgressLine also reads `aria-valuenow` with typed `attr()` where supported, for server-rendered pages before script runs.
- `checkFiles()` in `behaviors/upload.js` sorts chosen and dropped files by `accept` and `maxSize` (drops bypass the input's accept); the server must check again.
- New foundation Security with rules and four checks: no HTML sinks or code from strings, no style attributes, no unsafe URLs or inline handlers in examples, no raw hrefs from data.
- Supply chain: CI installs with `npm ci --ignore-scripts`, runs `npm audit`, pins actions to commit SHAs and keeps the token read-only without persisted credentials. Dependabot for npm and actions. `SECURITY.md` with private reporting and recommended headers.
- Test harness: a scenario's own Given replaces the Background's component; steps for the progress fill.

## 0.10.0

- UndoToast: the action has happened, the toast says what and offers Undo for six seconds, then the action stands. The window pauses while hovered, focused or the page is hidden (`behaviors/countdown.js`). A `role=status` region that exists before it speaks. Implements the Undo pattern, an alternative to ConfirmDialog for reversible actions.
- Skeleton: static grey lines and an optional image block for a first load with a known layout, hidden from screen readers. Instant feedback gets rules for skeletons and BlurHash image placeholders.
- Pattern Date input: native `type="date"` with `min` and `max` first (new TextField example); a custom calendar only with the full WAI-ARIA keyboard model.

## 0.9.0

- BottomBar: three to five destinations at the bottom of compact windows, sticky, padded by the bottom safe area, with full-height touch targets and two signals on the current item. The small-window half of the navigation rail pattern.
- Breadcrumbs: the path from home to the current page, which is text with `aria-current`, never a link. Separators come from CSS with empty alternative text. In compact windows only the parent and the current page stay, and the link is a full touch target.
- `layout.css`: `.jn-compact-only` and `.jn-wide-only` to show BottomBar or NavRail by window size.
- Patterns Hamburger menu, Mega menu and Footer, after the Nielsen Norman Group studies.
- Test harness: steps to set the window width and to measure target height; the current page as text.

## 0.8.0

- Foundation Elevation and surfaces: new tokens `--jn-color-raised` (lighter than paper in dark mode, after Material's elevation overlay) and `--jn-color-edge` (semi-transparent border). Dialog, BottomSheet and CommandMenu sit on the raised surface with an alpha edge. CommandMenu's options get concentric corners. `.jn-scroll-fade` (in `surfaces.css`) fades a scroll area only on the side with more to scroll, via a scroll-driven mask; the CommandMenu list uses it.
- Foundation Layout and viewport: window sizes compact, medium and expanded (600px, 840px), bottom bar versus NavRail, svh and dvh instead of vh (new check), safe-area insets, `overscroll-behavior: contain` in Dialog and the CommandMenu list.
- Typography: type sizes are rem now, so they follow the reader's font size; headings `text-wrap: balance`, paragraphs `pretty`; `.jn-prose` keeps running text to 65 characters; rules for zoom and text spacing (WCAG 1.4.4, 1.4.12, 1.4.8); tabular figures cite MDN.
- Foundation Icons: `.jn-icon` (in `icons.css`), size in em, stroke 1.5px next to regular text and 2px next to bold text and on the current NavRail item. New tokens `--jn-icon-size`, `--jn-icon-stroke`, `--jn-icon-stroke-bold`.
- Checks: concentric radii derived from tokens pass the squircle check; gradients in masks are not gradient backgrounds.

## 0.7.0

- BottomSheet: a modal Dialog at the bottom edge that slides up, keeps a visible close button, scrolls inside without leaking into the page and keeps the safe area free. The bar drags it down (`behaviors/sheet.js`: closes past a quarter of its height or on a fast flick, rubber-bands when pulled up, springs back otherwise).
- Checkbox: native box with a real label, hint and error; for choices sent with a form and for consent, which starts unchecked.
- Patterns Optimistic updates (show the result at once, roll back with a visible error) and Forms (validate on leaving a field, errors next to the field, shake only as an extra, `autocomplete="one-time-code"` for codes). TextField gets a shake on error under no-preference (`behaviors/shake.js`) and an OTP example.
- Test harness: a drag step for the sheet; "is reported N times" waits for events that come a task later.

## 0.6.0

- Tooltip: describes its trigger, first one after 700 ms, the next within 300 ms at once and without animation; shows the shortcut and sets `aria-keyshortcuts`; anchored with CSS anchor positioning where available. `behaviors/tooltip.js`.
- ToggleSwitch: `role=switch` button for settings that apply at once; the label says what is on.
- EmptyState: what is missing, why, and one action.
- Pagination (links with a URL template, or buttons) and LoadMore (count as a status message, works without a total for cursors). `behaviors/pages.js`.
- Fix: `joinery.css` now imports every component (ConfirmDialog, CommandMenu and FileUpload were missing); the registry check enforces it. FileUpload's label and hint keep a space between them in the accessible name.
- Examples can have an element child (`"child": { "tag": "button", "text": "Copy" }`).

## 0.5.0

- ConfirmDialog: a Dialog that names the consequence, with outcome buttons ("Keep file" / "Delete file"); the safe one comes first and takes the focus. Reports confirm or cancel once (Escape cancels). OK and Cancel in an example fail the check.
- CommandMenu: a combobox over a listbox in a modal. Fuzzy search with keywords, recent commands first, arrows, Enter or click to run, shortcut hints per entry (`aria-keyshortcuts` plus `.jn-kbd`), footer with the main key. Search in `behaviors/commands.js`.
- FileUpload: a drop zone that is a label around a real file input, one row per file with a StatusTag, a ProgressLine while uploading, the error in words, Retry and Remove. `behaviors/upload.js`: `uploadFile()` (XMLHttpRequest with progress), `preview()` with revoke, `catchStrayDrops()`, `formatBytes()`.
- Test harness: cancel, run, add, retry and remove events; parity ignores the case of attribute names.

## 0.4.0

- Motion foundation, after web.dev, Chrome for Developers, MDN and practitioners' notes: Button, HoldButton and SegmentedControl scale to 0.97 while pressed; Dialog appears from 0.97 with a fade (`@starting-style`) and fades out; ProgressLine fills with `translate` instead of `width`; Disclosure grows to height auto where `interpolate-size` works. New tokens `--jn-motion-press` and `--jn-motion-enter`.
- New behaviors: `theme.js` (`setTheme()`, theme changes in one frame with transitions off) and `view.js` (`changeView()`, view transitions with forward and back slides from `css/motion.css`, instant without the API or under reduced motion). The gallery uses `setTheme()`.
- New foundation Keyboard and access: keyboard-only use, reading order, alt texts, shortcut hints. `behaviors/shortcut.js` formats and matches shortcuts written with Mod (Command on Apple, Ctrl elsewhere); `.jn-kbd` shows them.
- Checks now run over the framework code and the examples too, not only the CSS: layout transitions, scale from 0, keyframes for state changes, motion without a reduced-motion branch, click handlers on div or span, pointer events without key events, positive tabindex, images without alt, `outline: none`.
- New keyboard scenarios: Tab order in NavRail and SegmentedControl.

## 0.3.0

- New foundation Anti-patterns: the 20 AI design slop indicators (an opinion list), each marked never or limited with a reason. Nine of them are checked in the CSS and one in the examples by `npm run check`, like a lint rule.
- StatusTag is in normal case instead of capitals; StatTile has no box and no negative letter spacing.

## 0.2.0

- Behavior in Gherkin: one `.feature` file per component (31 scenarios), run in a real Chromium against React, Vue and Svelte. Shown on each docs page; the registry check requires a feature file.
- Fix: a loading Button kept no accessible name (the label was `visibility: hidden`); it now fades with `opacity`.

## 0.1.0

- Tokens from the unsaid UI: themes plain and blue, each light and dark, via `light-dark()`.
- Shared CSS and 11 components in React, Vue and Svelte: Button, HoldButton, Mark, StatusTag, SegmentedControl, TextField, ProgressLine, Disclosure, NavRail, StatTile, Dialog.
- Registry of 8 foundations, 11 components and 7 patterns with sourced rules and typed relations.
- Generated docs, relation map, token tables, `graph.json` and a visual gallery.
- Tests: cross-framework HTML parity, color contrast in all themes, hold-to-confirm behavior, registry consistency.
