# Start here

From an empty folder to a running joinery page, for each integration, then what joinery needs from your stack and how its versions work. Every quickstart below was run as written; each one builds a small profile form with a text field, a Save button, a hold-to-confirm button and a status line.

## Before the first release

joinery is not on npm or PyPI yet: the first release waits for the one-time setup in [RELEASING.md](RELEASING.md). Until then, build the packages from the repository and install the files:

```sh
git clone https://github.com/CodeCaroS/joinery.git
cd joinery
npm ci
npm run build
mkdir -p ../joinery-packages
npm pack -w packages/core -w packages/react -w packages/vue -w packages/svelte --pack-destination ../joinery-packages
cd ..
```

This writes one `.tgz` file per package to `../joinery-packages`. Install core together with your framework's package, as the quickstarts show. After the first release, `npm install @codecaros/joinery-react` (or `-vue`, `-svelte`) and `pip install codecaros-joinery` replace this step.

## React

Needs Node 22 or newer and React 18 or newer.

```sh
npm create vite@latest profile -- --template react
cd profile
npm install ../joinery-packages/codecaros-joinery-core-*.tgz ../joinery-packages/codecaros-joinery-react-*.tgz
```

Replace `src/App.jsx`:

```jsx
import { useState } from "react";
import "@codecaros/joinery-core/joinery.css";
import "./app.css";
import { Button, HoldButton, StatusMessage, TextField } from "@codecaros/joinery-react";

export default function App() {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  return (
    <main>
      <h1>Profile</h1>
      <TextField id="name" label="Name" hint="As it should appear on invoices."
        value={name} onChange={event => setName(event.target.value)} />
      <div className="actions">
        <Button onClick={() => setSaved(`Saved: ${name || "no name"}`)}>Save</Button>
        <HoldButton onConfirm={() => { setName(""); setSaved("Profile cleared"); }}>Clear profile</HoldButton>
      </div>
      {saved && <StatusMessage tone="ok">{saved}</StatusMessage>}
    </main>
  );
}
```

Replace `src/main.jsx` (the template's own CSS files are no longer needed):

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
```

Add `src/app.css` for the page layout, with joinery's spacing tokens:

```css
main { display: grid; gap: var(--jn-space-3); max-width: 32rem; margin: 0 auto; padding: var(--jn-space-4); }
.actions { display: flex; flex-wrap: wrap; gap: var(--jn-space-2); }
```

In `index.html`, give the body joinery's root class: `<body class="jn-root">`. Then run `npm run dev` and open the address it prints. Type a name and press Save: "Saved: …" appears under the buttons. Hold Clear profile until the bar fills to empty the field.

## Vue

Needs Node 22 or newer and Vue 3.4 or newer.

```sh
npm create vite@latest profile -- --template vue
cd profile
npm install ../joinery-packages/codecaros-joinery-core-*.tgz ../joinery-packages/codecaros-joinery-vue-*.tgz
```

Replace `src/App.vue`:

```vue
<script setup>
import { ref } from "vue";
import "@codecaros/joinery-core/joinery.css";
import "./app.css";
import { Button, HoldButton, StatusMessage, TextField } from "@codecaros/joinery-vue";

const name = ref("");
const saved = ref("");
function clear() { name.value = ""; saved.value = "Profile cleared"; }
</script>

<template>
  <main>
    <h1>Profile</h1>
    <TextField id="name" label="Name" hint="As it should appear on invoices." v-model="name" />
    <div class="actions">
      <Button @click="saved = `Saved: ${name || 'no name'}`">Save</Button>
      <HoldButton @confirm="clear">Clear profile</HoldButton>
    </div>
    <StatusMessage v-if="saved" tone="ok">{{ saved }}</StatusMessage>
  </main>
</template>
```

Replace `src/main.js`, and delete `src/style.css` and `src/components/`:

```js
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
```

Add the same `src/app.css` as in the React quickstart, put `class="jn-root"` on the body in `index.html`, and run `npm run dev`.

## Svelte

Needs Node 22 or newer and Svelte 5.16 or newer (class lists as arrays).

```sh
npm create vite@latest profile -- --template svelte
cd profile
npm install ../joinery-packages/codecaros-joinery-core-*.tgz ../joinery-packages/codecaros-joinery-svelte-*.tgz
```

Replace `src/App.svelte`:

```svelte
<script>
  import "@codecaros/joinery-core/joinery.css";
  import "./app.css";
  import { Button, HoldButton, StatusMessage, TextField } from "@codecaros/joinery-svelte";

  let name = $state("");
  let saved = $state("");
</script>

<main>
  <h1>Profile</h1>
  <TextField id="name" label="Name" hint="As it should appear on invoices." bind:value={name} />
  <div class="actions">
    <Button onclick={() => (saved = `Saved: ${name || "no name"}`)}>Save</Button>
    <HoldButton onconfirm={() => { name = ""; saved = "Profile cleared"; }}>Clear profile</HoldButton>
  </div>
  {#if saved}<StatusMessage tone="ok">{saved}</StatusMessage>{/if}
</main>
```

Replace `src/main.js`, and delete `src/lib/`:

```js
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
```

Add the same `src/app.css` as in the React quickstart, put `class="jn-root"` on the body in `index.html`, and run `npm run dev`.

## Python and Jinja (FastAPI)

Needs Python 3.10 or newer and Jinja 3.1 or newer. The same macros work in Flask and Django with Jinja templates, as long as the templates that call them autoescape (Flask does for `.html` files; see the [Python README](packages/python/README.md)). After `npm run build` in the joinery folder:

```sh
mkdir profile && cd profile
python3 -m venv .venv
.venv/bin/pip install fastapi uvicorn ../joinery/packages/python
mkdir templates static
```

`app.py`:

```python
import joinery
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
templates = Jinja2Templates(directory="templates")
joinery.setup(templates.env)
app.mount("/static/joinery", StaticFiles(directory=joinery.STATIC), name="joinery")
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def profile(request: Request):
    return templates.TemplateResponse(request, "profile.html")
```

`templates/profile.html`:

```jinja
{% from "joinery/text-field.jinja" import TextField %}
{% from "joinery/button.jinja" import Button %}
{% from "joinery/hold-button.jinja" import HoldButton %}
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Profile</title>
  <link rel="stylesheet" href="/static/joinery/css/joinery.css">
  <link rel="stylesheet" href="/static/app.css">
  <script src="/static/joinery/behaviors/theme-boot.js"></script>
  <script type="module" src="/static/joinery/behaviors/auto.js"></script>
  <script type="module">
    // Components report what happens as joinery:<event> events.
    const status = document.querySelector("#saved");
    document.addEventListener("joinery:click", () => {
      status.textContent = `Saved: ${document.querySelector("#name").value || "no name"}`;
    });
    document.addEventListener("joinery:confirm", () => {
      document.querySelector("#name").value = "";
      status.textContent = "Profile cleared";
    });
  </script>
</head>
<body class="jn-root">
  <main>
    <h1>Profile</h1>
    {{ TextField(id="name", label="Name", hint="As it should appear on invoices.") }}
    <div class="actions">
      {% call Button() %}Save{% endcall %}
      {% call HoldButton() %}Clear profile{% endcall %}
    </div>
    <p id="saved" role="status"></p>
  </main>
</body>
</html>
```

Copy `app.css` from the React quickstart to `static/app.css`, run `.venv/bin/uvicorn app:app`, and open http://127.0.0.1:8000. `auto.js` wires every component on the page; the inline module script listens to the `joinery:<event>` events. Under a strict Content Security Policy, move that script to a file.

## Icons

`Icon` draws one of 38 recommended icons (`<Icon name="search" label="Search" />`, `{{ Icon("copy") }}` in Jinja); the list is on the [Icon page](docs/elements/icon.md). They come from Solar by 480 Design, Linear style, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): if your product shows them, credit "Icons: Solar by 480 Design, CC BY 4.0" somewhere people can find it, such as an about or licenses page. The text is exported as `ICON_CREDIT` (`@codecaros/joinery-core/behaviors/icon-paths.js`, `joinery.ICON_CREDIT` in Python). Other icons work too: any stroked 24px `svg` with the class `jn-icon` gets the same size and stroke.

## Links and your router

Components draw links as plain `<a href>`, so in an app with a client-side router a click would load the whole page again. Give joinery your router's link component once, before the first render.

Next.js: put `<Joinery>` around the page in your root layout. It comes from a new file `app/joinery.jsx`:

```jsx
"use client";
import Link from "next/link";
import { setLink } from "@codecaros/joinery-react";
setLink(Link);
export function Joinery({ children }) { return children; }
```

React Router, in `src/main.jsx`:

```jsx
import { Link } from "react-router";
import { setLink } from "@codecaros/joinery-react";
setLink(({ href, ...rest }) => <Link to={href} {...rest} />);
```

Vue Router, in `src/main.js`:

```js
import { h } from "vue";
import { RouterLink } from "vue-router";
import { setLink } from "@codecaros/joinery-vue";
setLink(({ href, ...rest }, { slots }) => h(RouterLink, { to: href, ...rest }, slots));
```

It draws the links to pages of your app in AppBar, BottomBar, Breadcrumbs, Card, ConsentBanner, Drawer, ListGroup, ListRow, NavRail, Pagination, Stepper and Table. Links to other sites, to a place on the same page and to files in a ChatLog stay plain `<a>`. Your component also gets links to files and server routes of your own site, such as `/report.pdf`: draw those as a plain `<a>` in it if your router doesn't. The Svelte package needs no such call: SvelteKit's router handles plain links by itself.

## Next.js and TypeScript

`@codecaros/joinery-react` is a client module: a server component can import from it directly and pass text, elements and data. Handlers such as `onClick`, and functions such as `panel`, need a client component of your own around them, and so do `setIcons()`, `setLink()` and the exported texts. The package brings its own types, generated from the registry; each component's props are exported as `ButtonProps`, `CardProps` and so on. Native attributes take React's spelling (`autoComplete`). The types leave out `ref`, since some components use it themselves: reach an element by its `id`.

## Vue, Svelte and core in TypeScript

`@codecaros/joinery-vue` and `@codecaros/joinery-svelte` bring types from the same registry: `vue-tsc`, `svelte-check` and your editor check props, slots or snippets, events and `v-model` or `bind:`. The value of a choice keeps the type of its options, so a ref or a state typed `"list" | "grid"` fits. Each component's props are exported here too, as `ButtonProps` and so on.

The functions of core that an app calls itself have types as well, such as `changeView()`, `matchesShortcut()`, `createTheme()` and `checkFiles()`. If you declared them in a file of your own, delete it.

## Tailwind

joinery works with Tailwind 4. Import both in your stylesheet, joinery first, and leave out `joinery.css`:

```css
@import "@codecaros/joinery-core/tailwind.css";
@import "tailwindcss";
```

joinery then sits in a layer of its own. Tailwind's reset does not reach its components, and a utility on a component wins over it. The tokens become utilities: `bg-paper`, `bg-soft`, `text-quiet`, `border-line`, `text-error`, `rounded-sm` to `rounded-lg`, `shadow-raised`, `font-sans`. They follow the theme and the scheme, and `dark:` follows `data-scheme`. Tailwind's own spacing has joinery's steps in it: `1`, `2`, `4`, `6`, `8` and `12` are 4 to 48 px.

## Print

Every page with `joinery.css` prints as a document: black on white, without bars, buttons and toasts, with Disclosures, Accordions, tree branches and all tabs open, and without rows cut at the end of a page. `jn-no-print` leaves something of yours out, `jn-print-only` shows something only on paper. The rules are on the [Print page](docs/elements/print.md).

## Compact

`data-density="compact"` makes everything inside it smaller: less space, lower controls with a mouse, the same text size. Put it on `<html>` for the whole app, on a container for one area, or on one component:

```html
<section data-density="compact">…</section>
```

```jsx
<Button data-density="compact">Save</Button>
```

```jinja
{% call Button(**{"data-density": "compact"}) %}Save{% endcall %}
```

`data-density="default"` switches back inside a compact area. Touch screens keep targets of 44 px. The rules are on the [Density page](docs/elements/density.md).

## Text on photos

Put `jn-scrim` on the box that holds the picture and write the text after it. A dark fade with eased stops sits under the text, so light text stays readable on bright photos and the fade has no visible edge:

```html
<figure class="jn-scrim">
  <img src="harbour.jpg" alt="Boats in the harbour at dusk">
  <figcaption class="jn-scrim__text">Harbour, 6 pm</figcaption>
</figure>
```

## Agents

An AI agent running in the page (a browser extension, an in-app assistant) can work joinery screens without clicking screenshots:

```js
import { createAgentBridge } from "@codecaros/joinery-core/behaviors/agent.js";
const agent = createAgentBridge({ allow: "#settings", confirm: ask => window.confirm(ask.text) });
agent.snapshot();                     // [{ ref: "c1", role: "button", name: "Save changes", state: {}, actions: ["click"] }, …]
await agent.act("c3", "fill", "Leipzig");
```

It acts through the real controls, so your app hears the same events as from a person. Secrets are reported as "(hidden)"; mark lasting actions with `data-agent-confirm`. The rules are on the [Agent bridge page](docs/elements/agent-bridge.md).

## Compatibility

| Tool | Supported | Tested in CI |
|---|---|---|
| React | 18 and newer (peer dependency `>=18`) | 19 |
| Vue | 3.4 and newer (`^3.4`) | 3.5 |
| Svelte | 5.16 (`^5.16.0`) | 5 |
| Node (tooling) | 22 and newer | 22 (CI), 24 (release) |
| Python | 3.10 and newer | 3.13 |
| Jinja | 3.1 and newer, below 4 | 3.1 |

**Browsers.** joinery targets current Chrome, Edge, Firefox and Safari (Baseline 2024). It relies on `<dialog>`, the Popover API, `:has()`, `light-dark()`, container queries and `:focus-visible`. Two features are enhancements and degrade gracefully: CSS anchor positioning (without it, a popover or menu opens centered by the browser) and `@starting-style` (without it, layers appear without the fade).

**Server rendering.** Every component renders complete HTML on the server: the parity test renders each registry example with React, Vue and Svelte on the server and with Jinja, and requires the same HTML. Behavior attaches after hydration (in an effect) or, without a framework, through `auto.js`.

**Right to left.** Set `dir="rtl"` on `<html>` (or any container) and joinery mirrors: component CSS uses logical properties (checked by the [Layout](docs/elements/layout.md) foundation), parts that point a direction have a `:dir(rtl)` variant, and the arrow keys of Tabs swap. Every example is checked for reflow at 320 px in right-to-left too, and ProgressLine, ToggleSwitch, Breadcrumbs, Timeline and Tabs are checked to draw in mirror image (`tests/behavior/a11y.test.js`). Texts are not translated: pass your own labels.

**Content Security Policy.** joinery sets no inline `style` attributes; components set their custom properties from script through the CSSOM, which `style-src 'self'` allows. Load `theme-boot.js` as a file, not inline.

## Versions

joinery follows [Semantic Versioning](https://semver.org/), and all packages share one version. While joinery is 0.x:

- a **patch** (0.31.1) fixes bugs without changing the API or intended behavior;
- a **minor** (0.32.0) adds components or backwards-compatible features, and is also where breaking changes land: they are listed under **Breaking** in [CHANGELOG.md](CHANGELOG.md) with a migration note.

From 1.0 on, breaking changes raise the major version. Deprecated components keep working for at least one more minor release. The full rules are in [GUIDELINES.md](GUIDELINES.md#4-testing-and-release-rules).
