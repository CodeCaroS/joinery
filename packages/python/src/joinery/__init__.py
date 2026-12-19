"""joinery for Python web apps: Jinja macros that render the same HTML as the React, Vue and
Svelte components, plus the CSS and the framework-free behaviors as static files.

    from jinja2 import Environment
    import joinery

    env = joinery.environment()            # or joinery.setup(your_env) for an existing one
    # in a template:
    #   {% from "joinery/button.jinja" import Button %}
    #   {% call Button(variant="secondary") %}Save{% endcall %}

Serve joinery.STATIC under a URL of your choice, e.g. /static/joinery/: it holds css/joinery.css
(with tokens and every component) and behaviors/ (theme-boot.js for <head>, and the framework-free logic).
"""
from __future__ import annotations

import json
from pathlib import Path

from jinja2 import ChoiceLoader, Environment, PackageLoader, select_autoescape

from . import helpers

__all__ = ["TEMPLATES", "STATIC", "GLOBALS", "THEMES", "environment", "loader", "setup"]

TEMPLATES = Path(__file__).parent / "templates"
STATIC = Path(__file__).parent / "static"
# The built-in themes, [{"value", "label"}], the first is the default; written by npm run build
# from tokens/themes/. ThemeSwitch offers them unless you pass your own list.
THEMES = json.loads((Path(__file__).parent / "themes.json").read_text(encoding="utf-8"))

GLOBALS = {
    "jn_attrs": helpers.attrs,
    "jn_cx": helpers.cx,
    "jn_safe_href": helpers.safe_href,
    "jn_page_window": helpers.page_window,
    "jn_fill": helpers.fill,
    "jn_format_bytes": helpers.format_bytes,
    "jn_format_shortcut": helpers.format_shortcut,
    "jn_aria_key_shortcuts": helpers.aria_key_shortcuts,
    "jn_order_commands": helpers.order_commands,
    "jn_layout_timeline": helpers.layout_timeline,
    "jn_highlight_lines": helpers.highlight_lines,
    "jn_sort_rows": helpers.sort_rows,
    "jn_cell_text": helpers.cell_text,
    "jn_find_column": helpers.find_column,
    "jn_themes": THEMES,
}


def loader():
    """A loader for the "joinery/..." templates."""
    return PackageLoader("joinery", "templates")


def setup(env: Environment) -> Environment:
    """Adds the joinery templates and helpers to an existing environment (FastAPI, Flask, Django-Jinja)."""
    env.loader = ChoiceLoader([env.loader, loader()]) if env.loader else loader()
    env.globals.update(GLOBALS)
    return env


def environment(**options) -> Environment:
    """A new environment with autoescaping on, the joinery templates and helpers."""
    options.setdefault("autoescape", select_autoescape(default=True, default_for_string=True))
    return setup(Environment(**options))
