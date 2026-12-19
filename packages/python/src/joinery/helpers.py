"""Python ports of the core behaviors the templates need on the server.

Each function matches its JavaScript twin in packages/core/behaviors, so a page rendered by
the Jinja macros is the same HTML the React, Vue and Svelte components render.
"""
from __future__ import annotations

import math
import re

# behaviors/url.js
SAFE_SCHEMES = ("http", "https", "mailto", "tel")
_CONTROL = re.compile("[\u0000-\u0020\u007f-\u009f]")
_SCHEME = re.compile(r"^([a-z][a-z0-9+.-]*):", re.IGNORECASE)


def safe_href(href):
    """The href, or None when it uses a scheme other than http, https, mailto or tel."""
    if href is None:
        return None
    text = str(href)
    scheme = _SCHEME.match(_CONTROL.sub("", text))
    if not scheme:
        return text
    return text if scheme.group(1).lower() in SAFE_SCHEMES else None


# behaviors/pages.js
def page_window(page, count, around=1):
    """[1, "gap", 4, 5, 6, "gap", 10] for page_window(5, 10)."""
    if count < 1:
        return []
    p = min(max(1, page), count)
    keep = {1, count} | {i for i in range(p - around, p + around + 1) if 1 <= i <= count}
    out = []
    for n in sorted(keep):
        prev = out[-1] if out else None
        if isinstance(prev, int) and n - prev == 2:
            out.append(prev + 1)
        elif isinstance(prev, int) and n - prev > 2:
            out.append("gap")
        out.append(n)
    return out


def _text(value):
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def fill(text, values=None, **more):
    """Fills {name} placeholders: fill("Showing {shown} of {total}", shown=20, total=134)."""
    values = {**(values or {}), **more}
    return re.sub(r"\{(\w+)\}", lambda m: _text(values[m.group(1)]) if m.group(1) in values else m.group(0), text)


# behaviors/upload.js
def format_bytes(size):
    if not isinstance(size, (int, float)) or isinstance(size, bool) or size < 0 or not math.isfinite(size):
        return ""
    units = ["B", "kB", "MB", "GB", "TB"]
    i, n = 0, size
    while n >= 1000 and i < len(units) - 1:
        n /= 1000
        i += 1
    if i == 0:
        shown = _text(n)
    elif n < 10:
        shown = f"{n:.1f}"
    else:
        shown = str(math.floor(n + 0.5))  # Math.round
    return f"{shown} {units[i]}"


# behaviors/shortcut.js
MODIFIERS = ["Mod", "Ctrl", "Alt", "Shift"]
_MAC_SIGNS = {"Mod": "⌘", "Ctrl": "⌃", "Alt": "⌥", "Shift": "⇧", "Enter": "↩", "Escape": "Esc"}
_OTHER_NAMES = {"Mod": "Ctrl", "Escape": "Esc"}


def parse_shortcut(shortcut):
    parts = [p.strip() for p in shortcut.split("+") if p.strip()]
    key = parts.pop() if parts else None
    if not key or key in MODIFIERS:
        raise ValueError(f'shortcut "{shortcut}" needs a key after its modifiers')
    for m in parts:
        if m not in MODIFIERS:
            raise ValueError(f'shortcut "{shortcut}": unknown modifier "{m}"')
    return [m for m in MODIFIERS if m in parts], key


def format_shortcut(shortcut, apple=False):
    modifiers, key = parse_shortcut(shortcut)

    def name(k):
        found = (_MAC_SIGNS if apple else _OTHER_NAMES).get(k)
        return found if found is not None else (k.upper() if len(k) == 1 else k)

    names = [name(k) for k in [*modifiers, key]]
    return "".join(names) if apple else "+".join(names)


def aria_key_shortcuts(shortcut, apple=False):
    modifiers, key = parse_shortcut(shortcut)
    aria = {"Mod": "Meta" if apple else "Control", "Ctrl": "Control", "Alt": "Alt", "Shift": "Shift"}
    return "+".join([*(aria[m] for m in modifiers), key.upper() if len(key) == 1 else key])


# behaviors/commands.js (the order before anything is typed: recent commands first)
def order_commands(commands, recent=()):
    recent = list(recent or [])

    def rank(item):
        index, command = item
        return (recent.index(command["id"]) if command["id"] in recent else math.inf, index)

    return [command for _, command in sorted(enumerate(commands or []), key=rank)]


def cx(*classes):
    """Joins the class names that are set."""
    return " ".join(c for c in classes if c)


def attrs(*groups):
    """Renders attributes from dicts; later dicts win. None and False leave an attribute out,
    True writes it without a value. Values are escaped; names must be plain attribute names."""
    from markupsafe import Markup, escape

    merged = {}
    for group in groups:
        merged.update(group or {})
    out = []
    for name, value in merged.items():
        if not _NAME.match(name):
            raise ValueError(f"not an attribute name: {name!r}")
        if value is None or value is False:
            continue
        out.append(f" {name}" if value is True else f' {name}="{escape(_text(value))}"')
    return Markup("".join(out))


_NAME = re.compile(r"^[a-zA-Z_:][a-zA-Z0-9_:.-]*$")
