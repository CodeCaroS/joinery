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
import warnings
from pathlib import Path

from jinja2 import ChoiceLoader, Environment, PackageLoader, select_autoescape

from . import helpers

__all__ = ["TEMPLATES", "STATIC", "GLOBALS", "THEMES", "ICONS", "ICON_CREDIT", "environment", "loader", "setup"]

TEMPLATES = Path(__file__).parent / "templates"
STATIC = Path(__file__).parent / "static"
# The built-in themes, [{"value", "label"}], the first is the default; written by npm run build
# from tokens/themes/. ThemeSwitch offers them unless you pass your own list.
THEMES = json.loads((Path(__file__).parent / "themes.json").read_text(encoding="utf-8"))
# The recommended icons, {name: [path data]}, and the credit their license (CC BY 4.0) asks for;
# written by npm run icons. The Icon macro draws them.
_ICONS = json.loads((Path(__file__).parent / "icons.json").read_text(encoding="utf-8"))
ICONS, ICON_CREDIT = _ICONS["icons"], _ICONS["credit"]

GLOBALS = {
    "jn_attrs": helpers.attrs,
    "jn_cx": helpers.cx,
    "jn_safe_href": helpers.safe_href,
    "jn_page_window": helpers.page_window,
    "jn_fill": helpers.fill,
    "jn_format_bytes": helpers.format_bytes,
    "jn_format_shortcut": helpers.format_shortcut,
    "jn_aria_key_shortcuts": helpers.aria_key_shortcuts,
    "jn_speak_shortcut": helpers.speak_shortcut,
    "jn_shortcut_keys": helpers.shortcut_keys,
    "jn_bar_layout": helpers.bar_layout,
    "jn_num": helpers._num,
    "jn_ratio_class": helpers.ratio_class,
    "jn_rating_steps": helpers.rating_steps,
    "jn_rating_filled": helpers.rating_filled,
    "jn_rating_text": helpers.rating_text,
    "jn_tree_tab_stop": helpers.tree_tab_stop,
    "jn_line_points": helpers.line_points,
    "jn_line_range": helpers.line_range,
    "jn_order_commands": helpers.order_commands,
    "jn_layout_timeline": helpers.layout_timeline,
    "jn_highlight_lines": helpers.highlight_lines,
    "jn_sort_rows": helpers.sort_rows,
    "jn_cell_text": helpers.cell_text,
    "jn_find_column": helpers.find_column,
    "jn_initials": helpers.initials,
    "jn_more_text": helpers.more_text,
    "jn_json": helpers.json_compact,
    "jn_year_weeks": helpers.year_weeks,
    "jn_heatmap_layout": helpers.heatmap_layout,
    "jn_heatmap_level": helpers.heatmap_level,
    "jn_heatmap_stop": helpers.heatmap_stop,
    "jn_month_weeks": helpers.month_weeks,
    "jn_calendar_month": helpers.calendar_month,
    "jn_start_day": helpers.start_day,
    "jn_calendar_texts": helpers.CALENDAR_TEXTS,
    "jn_day_label": helpers.day_label,
    "jn_weekday_order": helpers.weekday_order,
    "jn_month_names": helpers.MONTH_NAMES,
    "jn_day_names": helpers.DAY_NAMES,
    "jn_themes": THEMES,
    "jn_icons": ICONS,
    "jn_icon_drawing": helpers.icon_drawing,
}


def loader():
    """A loader for the "joinery/..." templates."""
    return PackageLoader("joinery", "templates")


def setup(env: Environment, icons: dict | None = None) -> Environment:
    """Adds the joinery templates and helpers to an existing environment (FastAPI, Flask, Django-Jinja).

    icons replaces named icons or adds your own, as setIcons() does in JavaScript: {"close": "fa-solid fa-xmark"}
    (classes of an icon font), {"viewBox", "paths", "filled"} or a list of stroke paths on a 24px grid."""
    env.loader = ChoiceLoader([env.loader, loader()]) if env.loader else loader()
    env.globals.update(GLOBALS, jn_icons={**ICONS, **{k: v for k, v in (icons or {}).items() if v is not None}})
    # The macros render user text, so their props are always escaped, whatever the host app decided
    # for its own templates (Flask only escapes .html/.xml, a bare Environment() escapes nothing).
    # What a non-escaping template passes in through {% call %} is that template's own output, so the
    # templates that call joinery must escape too: warn when this environment clearly doesn't.
    host = env.autoescape
    if not (host("page.html") if callable(host) else host):
        warnings.warn("joinery.setup(): this environment does not autoescape, so text in {% call %} blocks and "
                      "your own templates is not escaped. Use joinery.environment() or "
                      "autoescape=select_autoescape(default=True).", stacklevel=2)
    if not getattr(host, "_joinery", False):
        def autoescape(name):
            if name is not None and name.startswith("joinery/"):
                return True
            return host(name) if callable(host) else bool(host)
        autoescape._joinery = True
        env.autoescape = autoescape
    return env


def environment(icons: dict | None = None, **options) -> Environment:
    """A new environment with autoescaping on, the joinery templates and helpers."""
    options.setdefault("autoescape", select_autoescape(default=True, default_for_string=True))
    return setup(Environment(**options), icons=icons)
