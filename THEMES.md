# Themes

A theme sets joinery's colors (light and dark) and, if it wants, its font and its corners. Everything else
(space, size, motion) stays the same, so every component works in every theme. joinery ships six:

| Theme | Character |
|---|---|
| `plain` (default) | Black and white with one yellow highlighter. |
| `blue` | Navy, powder blue and a red underline on a white or neutral dark page. |
| `contrast` | For low vision: black and white, text at 7:1 or more, a marker with an edge, Atkinson Hyperlegible or Verdana, sharp corners. |
| `csv` | The CSV & Co. brand: navy ink, amber marker, Archivo where installed. |
| `lunnoki` | The Lunnoki brand: deep blue and white, a night sky in the dark scheme, a gold marker, Alegreya Sans where installed. |
| `pencil` | Graphite and the salmon red of a carpenter's pencil mark, rounded system font, round corners. |

[docs/themes.md](docs/themes.md) lists every color of every theme.

## Use a theme

Set `data-theme` on `<html>`; leave it out for `plain`. `data-scheme="light"` or `"dark"` forces a scheme,
otherwise the system decides.

```html
<html data-theme="pencil">
```

The ThemeSwitch component offers every built-in theme and remembers the choice. Pass `themes` to offer
fewer, or your own:

```jsx
<ThemeSwitch themes={[{ value: "plain", label: "Plain" }, { value: "shop", label: "Shop" }]} />
```

## Make your own

### Inside this repository

```sh
npm run theme -- new shop --accent "#2a9d8f"
npm run build
```

`new` derives every color from the one accent in OKLCH, with even lightness steps, and moves colors
lighter or darker until each pair joinery promises reaches its contrast (4.5:1 for text, 3:1 for
controls). Options: `--marker "#ffd6a8"` for an own highlighter color, `--font "Inter, system-ui,
sans-serif"`, `--corners sharp|slight|round` (one set for the whole theme: sharp 0, slight 3/6/8px, the
default, round 6/12/16px; circles and thin lines stay round), `--label`, `--description`, `--force` to replace a file.

The result is `tokens/themes/shop.json`. Change single colors there if you like: `npm run build` checks
every theme again and stops on a color pair below its contrast, an unknown color name, or a font stack
that is not sans (serif and monospace faces are anti-patterns 3 and 17). The theme then appears in
`tokens.css`, in the ThemeSwitch's default list, in the Jinja `jn_themes` global and in the docs.

The three code colors (`code-keyword`, `code-string`, `code-literal`, for CodeBlock's highlighting) are
optional in a theme file: the build derives the ones you leave out and moves them until they reach 4.5:1
on soft and paper.

### In an app that installs joinery

No build needed. Print the CSS once and add it after joinery's CSS:

```sh
node --input-type=module -e "import { createTheme, themeCss } from '@codecaros/joinery-core/behaviors/create-theme.js'; process.stdout.write(themeCss(createTheme({ name: 'shop', accent: '#2a9d8f' })))" > shop-theme.css
```

or, from a clone of this repository, `npm run -s theme -- css shop --accent "#2a9d8f"`. Or make it in the
browser at runtime:

```js
import { createTheme, themeCss } from "@codecaros/joinery-core/behaviors/create-theme.js";

const sheet = new CSSStyleSheet();
sheet.replaceSync(themeCss(createTheme({ name: "shop", accent: "#2a9d8f", font: "Inter, system-ui, sans-serif" })));
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
```

`themeCss` refuses anything that is not a `#rrggbb` color or a plain font stack, so a value from a
settings page can't inject other CSS. A constructed stylesheet also works under a strict Content
Security Policy without `'unsafe-inline'`.

By hand, a theme is one block with all seventeen colors (fourteen plus the three code colors) as `light-dark(light, dark)` pairs. Copy one from
`packages/core/css/tokens.css` and change the values; check them against the pairs in
`packages/core/behaviors/create-theme.js` (`CONTRAST_PAIRS`).

## Icons

An app can use its own icon set. There are two kinds of icons, and each is swapped in one place.

**Named icons** are what `Icon`, `iconStart`, `iconEnd` and the `icon` of NavRail and BottomBar draw. Replace
them, or add names, once before the first render (on the server too):

```js
import { setIcons } from "@codecaros/joinery-react"; // or -vue, -svelte
import { faXmark, faHouse } from "@fortawesome/free-solid-svg-icons";

setIcons({
  close: faXmark,                                    // Font Awesome's SVG packages
  home: faHouse,
  search: "fa-solid fa-magnifying-glass",            // classes of an icon font: draws <i class="…">
  rocket: { viewBox: "0 0 16 16", paths: ["M…"], filled: true }, // your own shape, under a new name
});
```

In Python: `joinery.setup(env, icons={"search": "fa-solid fa-magnifying-glass"})`. The set of an app is shared by
all its requests, so don't change it per user.

An `iconStart` or `iconEnd` can also be an element of your own: a React element, a Vue component or slot, a
Svelte snippet, a Jinja `Markup` string. `<Button iconStart={<FontAwesomeIcon icon={faPlus} />}>` works without
`setIcons`.

**Glyphs** are the small marks components draw themselves: the cross that closes a Dialog, the check of a
chosen chip, the stars of Rating. Each is a character in a `--jn-glyph-*` property, listed in
[Icons](docs/elements/icons.md#glyphs). For Font Awesome, load its CSS and then the ready-made set:

```css
@import "@codecaros/joinery-core/joinery.css";
@import "@fortawesome/fontawesome-free/css/all.css";
@import "@codecaros/joinery-core/css/icon-sets/font-awesome.css";
```

For another icon font, copy that file and change the font and the characters. The properties also work on a
single container. Font Awesome is not part of joinery; its license applies.
