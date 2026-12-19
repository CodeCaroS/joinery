# codecaros-joinery

joinery for Python web apps (FastAPI, Flask, Django with Jinja): one Jinja macro per component, rendering exactly the HTML the React, Vue and Svelte components render, plus the CSS as static files. The same registry examples are checked for all four in the parity test.

```sh
pip install codecaros-joinery
```

```python
import joinery
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

templates = Jinja2Templates(directory="templates")
joinery.setup(templates.env)  # adds the "joinery/..." templates and their helpers
app.mount("/static/joinery", StaticFiles(directory=joinery.STATIC), name="joinery")
```

```jinja
<link rel="stylesheet" href="/static/joinery/css/joinery.css">
{% from "joinery/button.jinja" import Button %}
{% from "joinery/stat-tile.jinja" import StatTile %}

{% call Button(variant="secondary") %}Save changes{% endcall %}
{{ StatTile(label="Videos read", value="128", compare="+12 since Monday") }}
```

Props are named as in the other frameworks (`closeLabel`, `privacyHref`); `class_` adds a class, and any other keyword becomes an attribute (`type="date"`, `**{"aria-describedby": "why"}`). Text is escaped by Jinja's autoescaping, links from data pass the same scheme check as in JavaScript.

Behavior comes from one module script, the same code the React, Vue and Svelte components use:

```html
<script src="/static/joinery/behaviors/theme-boot.js"></script>   <!-- in <head>: stored theme before the first paint -->
<script type="module" src="/static/joinery/behaviors/auto.js"></script>
```

It wires every component on the page and every one added later (htmx swaps included). Components report what happens as bubbling `joinery:<event>` events (`joinery:confirm`, `joinery:change` with the value in `event.detail`, `joinery:close` ...), and `element.joinery.set("open", true)` opens a dialog, sheet, command menu or toast. Every Gherkin scenario runs against the Jinja HTML with this script too.

Every component, rule and relation is documented, with live previews, at https://codecaros.github.io/joinery/ (source: https://github.com/CodeCaroS/joinery). MIT license.
