"""Python ports of the core behaviors the templates need on the server.

Each function matches its JavaScript twin in packages/core/behaviors, so a page rendered by
the Jinja macros is the same HTML the React, Vue and Svelte components render.
"""
from __future__ import annotations

import builtins
import json
import math
import re
import unicodedata
from pathlib import Path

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
_MAC_SIGNS = {"Mod": "⌘", "Ctrl": "⌃", "Alt": "⌥", "Shift": "⇧", "Enter": "↩\ufe0e", "Escape": "Esc"}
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


_SPOKEN = {
    True: {"Mod": "Command", "Ctrl": "Control", "Alt": "Option", "Shift": "Shift", "Enter": "Return"},
    False: {"Mod": "Control", "Ctrl": "Control", "Alt": "Alt", "Shift": "Shift"},
}


def shortcut_keys(shortcut, apple=False):
    modifiers, key = parse_shortcut(shortcut)
    names = _MAC_SIGNS if apple else _OTHER_NAMES
    return [names.get(k) or (k.upper() if len(k) == 1 else k) for k in [*modifiers, key]]


def speak_shortcut(shortcut, apple=False):
    modifiers, key = parse_shortcut(shortcut)
    words = _SPOKEN[bool(apple)]
    return " ".join(words.get(k) or (k.upper() if len(k) == 1 else k) for k in [*modifiers, key])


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


def icon_drawing(icon):
    """How to draw an icon: {"className"} or {"viewBox", "paths", "filled"}. Same as iconDrawing() in icons.js."""
    if not icon:
        return None
    if isinstance(icon, str):
        return {"className": icon}
    if isinstance(icon, dict):
        if "icon" in icon:  # an icon object of Font Awesome's SVG packages
            width, height, _, _, path = icon["icon"]
            pad = int(height / 12 + 0.5)
            return {"viewBox": f"{-pad} {-pad} {width + 2 * pad} {height + 2 * pad}", "paths": [path] if isinstance(path, str) else path, "filled": True}
        return {"viewBox": icon.get("viewBox", "0 0 24 24"), "paths": icon["paths"], "filled": bool(icon.get("filled"))}
    return {"viewBox": "0 0 24 24", "paths": icon, "filled": False}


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


# Timeline lanes: the same layout as behaviors/timeline.js, so the Jinja HTML matches the other renderers.
_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200]
TIMELINE_MIN_SHARE = 0.03


def format_time(seconds):
    """0:07, 1:05:09. Seconds, rounded down."""
    try:
        s = max(0, int(float(seconds or 0) // 1))
    except (TypeError, ValueError):
        s = 0
    h, m, r = s // 3600, (s % 3600) // 60, s % 60
    return f"{h}:{m:02d}:{r:02d}" if h else f"{m}:{r:02d}"


def _num(v):
    """A float as JavaScript prints it: 12 rather than 12.0."""
    return int(v) if float(v).is_integer() else v


def _round4(v):
    return _num(math.floor(v * 10000 + 0.5) / 10000)


def timeline_ticks(duration):
    d = max(0.0, float(duration or 0))
    if not d:
        return []
    step = next((s for s in _STEPS if d / s <= 8), math.ceil(d / 8))
    out, t = [], 0
    while t <= d + 1e-9:
        out.append({"at": _round4(t / d), "time": t, "label": format_time(t)})
        t += step
    return out


def layout_timeline(duration, lanes=(), range_label="{start} to {end}"):
    d = max(float(duration or 0), 1e-9)
    clamp = lambda v: min(1.0, max(0.0, v))  # noqa: E731
    out = []
    for lane in lanes or ():
        ends = []
        events = []
        raw = [dict(e, start=_num(float(e.get("start") or 0)), end=_num(max(float(e.get("end") or 0), float(e.get("start") or 0))))
               for e in lane.get("events") or ()]
        for e in sorted(raw, key=lambda e: (e["start"], e["end"])):
            at = clamp(e["start"] / d)
            span = clamp(e["end"] / d) - at
            reach = at + max(span, TIMELINE_MIN_SHARE)
            row = next((i for i, end in enumerate(ends) if end <= at), -1)
            if row == -1:
                row = len(ends)
                ends.append(reach)
            else:
                ends[row] = reach
            events.append(dict(e, at=_round4(at), span=_round4(span), row=row,
                               label=re.sub(r"\{(start|end)\}", lambda m: format_time(e[m.group(1)]), range_label)))
        out.append(dict(lane, events=events, rows=max(1, len(ends))))
    return {"ticks": timeline_ticks(duration), "lanes": out}


# ---------- Syntax highlighting (CodeBlock) ----------
# The same loop as packages/core/behaviors/highlight.js over the same rules (grammars.json, written by
# npm run build from highlight-grammars.js), so Jinja renders the same HTML as React, Vue and Svelte.
_GRAMMAR_DATA = json.loads((Path(__file__).parent / "grammars.json").read_text(encoding="utf-8"))
_COMPILED = {}


def _grammar(name):
    if name not in _COMPILED:
        g = _GRAMMAR_DATA["grammars"][name]
        rules = g if isinstance(g, list) else g["rules"]
        flags = re.ASCII | (re.IGNORECASE if isinstance(g, dict) and g.get("i") else 0)
        _COMPILED[name] = [(re.compile(r["p"], flags), r.get("g"), r.get("t", "")) for r in rules]
    return _COMPILED[name]


def language_name(language):
    """The grammar name for a language name or alias, or None."""
    key = str(language or "").lower()
    name = _GRAMMAR_DATA["aliases"].get(key, key)
    return name if name in _GRAMMAR_DATA["grammars"] else None


def _tokenize(code, name, out):
    rules = _grammar(name)
    pos, plain = 0, []

    def flush():
        if plain:
            out.append({"t": "", "s": "".join(plain)})
            plain.clear()

    def push(t, s):
        if not s:
            return
        if not t:
            plain.append(s)
            return
        flush()
        out.append({"t": t, "s": s})

    while pos < len(code):
        for regex, types, type_ in rules:
            m = regex.match(code, pos)
            if not m or m.end() == pos:
                continue
            if types:
                for i, t in enumerate(types):
                    part = m.group(i + 1)
                    if not part:
                        continue
                    if t.startswith("@"):
                        flush()
                        _tokenize(part, t[1:], out)
                    else:
                        push(t, part)
            else:
                push(type_, m.group(0))
            pos = m.end()
            break
        else:
            plain.append(code[pos])
            pos += 1
    flush()
    return out


def highlight_lines(code, language=None):
    """Lines of tokens, [[{"t": type or "", "s": text}]], as highlightLines in JavaScript."""
    text = "" if code is None else str(code)
    name = language_name(language)
    tokens = _tokenize(text, name, []) if name else [{"t": "", "s": text}]
    lines = [[]]
    for tok in tokens:
        for i, part in enumerate(tok["s"].split("\n")):
            if i:
                lines.append([])
            if not part:
                continue
            line = lines[-1]
            if line and line[-1]["t"] == tok["t"]:
                line[-1]["s"] += part
            else:
                line.append({"t": tok["t"], "s": part})
    return lines


# ---------- Table (same as packages/core/behaviors/table.js) ----------
def cell_text(value):
    """The text shown in a table cell, as JavaScript's String(value)."""
    return "" if value is None else _text(value)


def _sort_key(value, numeric):
    if numeric:
        if value is None or value == "" or isinstance(value, bool):
            return -math.inf
        try:
            n = float(value)
        except (TypeError, ValueError):
            return -math.inf
        return -math.inf if math.isnan(n) else n
    text = cell_text(value).lower()
    plain = "".join(c for c in unicodedata.normalize("NFD", text.replace("ß", "ss")) if not unicodedata.category(c).startswith("M"))
    return f"{plain}\0{text}"


def sort_rows(rows, column=None, direction=None):
    """Rows sorted by column["key"] like sortRows in JavaScript: stable, numbers or text without case."""
    rows = list(rows)
    if not column or direction not in ("ascending", "descending"):
        return rows
    keyed = [(_sort_key(row.get(column["key"]), column.get("numeric")), i, row) for i, row in enumerate(rows)]
    keyed.sort(key=lambda x: x[0], reverse=direction == "descending")
    return [row for _, _, row in keyed]


def find_column(columns, key):
    return next((c for c in columns if c.get("key") == key), None)



# behaviors/avatar.js
def initials(name):
    """"Ada Lovelace" -> "AL", "Grace" -> "G": first letter of the first and the last word."""
    words = str(name or "").split()
    if not words:
        return ""
    return (words[0][0] + (words[-1][0] if len(words) > 1 else "")).upper()


def more_text(text, n):
    """"{n} more" with n filled in."""
    return str(text).replace("{n}", str(n))


def json_compact(value):
    """JSON as JavaScript's JSON.stringify writes it: no spaces, non-ASCII kept, so server and client HTML match."""
    import json

    return json.dumps(value, separators=(",", ":"), ensure_ascii=False)


# behaviors/calendar.js
MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]


def _date(value):
    import datetime
    y, m, d = (int(p) for p in value.split("-"))
    return datetime.date(y, m, d)


def _iso(day):
    return f"{day.year:04d}-{day.month:02d}-{day.day:02d}"


def _weekday(day):
    """0 Sunday ... 6 Saturday, as Date.getUTCDay()."""
    return (day.weekday() + 1) % 7


def day_label(date, month_names=None):
    """"12 March 2026", the name a day cell is read by."""
    day = _date(date)
    return f"{day.day} {(month_names or MONTH_NAMES)[day.month - 1]} {day.year}"


def weekday_order(week_start=1, day_names=None):
    names = day_names or DAY_NAMES
    return [names[(week_start + i) % 7] for i in range(7)]


def _grid(first, last, week_start):
    import datetime
    day = first - datetime.timedelta(days=(_weekday(first) - week_start) % 7)
    weeks = []
    while day <= last:
        week = []
        for _ in range(7):
            week.append(_iso(day) if first <= day <= last else None)
            day += datetime.timedelta(days=1)
        weeks.append(week)
    return weeks


def year_weeks(year, week_start=1, start=None, end=None):
    """A year (or start..end within it) as week columns: {"weeks": [[iso or None] * 7], "months": [{"month", "span"}]}."""
    import datetime
    first = _date(start) if start else datetime.date(year, 1, 1)
    last = _date(end) if end else datetime.date(year, 12, 31)
    weeks = _grid(first, last, week_start)
    months = []
    for week in weeks:
        month = int(next(d for d in week if d)[5:7])
        if months and months[-1]["month"] == month:
            months[-1]["span"] += 1
        else:
            months.append({"month": month, "span": 1})
    return {"weeks": weeks, "months": months}


def month_weeks(month, week_start=1):
    """A month ("YYYY-MM") as week rows of 7, None outside the month."""
    import calendar
    import datetime
    y, m = (int(p) for p in month.split("-"))
    return _grid(datetime.date(y, m, 1), datetime.date(y, m, calendar.monthrange(y, m)[1]), week_start)


CALENDAR_TEXTS = {"previous": "Previous month", "next": "Next month", "marked": "has entries"}


def _add_months(date, n):
    import calendar
    y, m, d = (int(p) for p in date.split("-"))
    total = y * 12 + (m - 1) + n
    ny, nm = total // 12, total % 12 + 1
    return f"{ny:04d}-{nm:02d}-{min(d, calendar.monthrange(ny, nm)[1]):02d}"


def clamp_day(date, min_=None, max_=None):
    if min_ and date < min_:
        return min_
    if max_ and date > max_:
        return max_
    return date


def start_day(value=None, month=None, today=None, min_=None, max_=None):
    """The Calendar's Tab stop: the chosen day, else today if month holds it, else the first of month, else today."""
    import datetime
    if value:
        day = value
    elif month:
        day = today if today and today.startswith(month) else f"{month}-01"
    else:
        day = today or datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    return clamp_day(day, min_, max_)


def calendar_month(active, value=None, today=None, min_=None, max_=None, marked=(), disabled=(), week_start=1, month_names=None, marked_label=None):
    """The same as calendarMonth() in behaviors/calendar.js: title, previous, next and the week rows of day cells."""
    names = month_names or MONTH_NAMES
    label_marked = marked_label or CALENDAR_TEXTS["marked"]
    marked, disabled = list(marked or ()), list(disabled or ())
    month = active[:7]
    y, m = (int(p) for p in month.split("-"))
    before, after = _add_months(f"{month}-01", -1)[:7], _add_months(f"{month}-01", 1)[:7]
    rows = []
    for row in month_weeks(month, week_start):
        cells = []
        for date in row:
            if not date:
                cells.append(None)
                continue
            is_marked = date in marked
            label = day_label(date, names)
            cells.append({
                "date": date, "day": int(date[8:]), "label": f"{label}, {label_marked}" if is_marked else label,
                "selected": date == value, "today": date == today, "marked": is_marked, "stop": date == active,
                "disabled": date in disabled or bool(min_ and date < min_) or bool(max_ and date > max_),
            })
        rows.append(cells)
    return {
        "month": month, "title": f"{names[m - 1]} {y}", "rows": rows,
        "previous": None if min_ and before < min_[:7] else before,
        "next": None if max_ and after > max_[:7] else after,
    }


# behaviors/chart.js (min and max are argument names here, as in JavaScript)
_max, _min = builtins.max, builtins.min


def bar_layout(data=(), max=None):
    top = max if max is not None else _max([0, *(d["value"] for d in data)])
    return [{**d, "width": _round4(_min(_max(d["value"], 0), top) / top * 100) if top > 0 else 0} for d in data]


def line_range(values=(), min=None, max=None):
    values = list(values)
    if not values:
        return {"min": 0 if min is None else min, "max": 0 if max is None else max}
    return {"min": min if min is not None else _min(values), "max": max if max is not None else _max(values)}


def line_points(values=(), width=100, height=40, min=None, max=None):
    values = list(values)
    if not values:
        return ""
    r = line_range(values, min, max)
    span = r["max"] - r["min"]
    out = []
    for i, v in enumerate(values):
        x = width / 2 if len(values) == 1 else i / (len(values) - 1) * width
        y = height - (_min(_max(v, r["min"]), r["max"]) - r["min"]) / span * height if span > 0 else height / 2
        out.append(f"{_round4(x)},{_round4(y)}")
    return " ".join(out)


# behaviors/ratio.js
RATIOS = ["1/1", "4/3", "3/2", "16/9", "3/4", "9/16"]


def ratio_class(ratio, fallback="16/9"):
    return (ratio if ratio in RATIOS else fallback).replace("/", "-")


# behaviors/rating.js
def rating_steps(max=5):
    return list(range(1, _max(1, int(math.floor(max + 0.5))) + 1))


def rating_filled(value, max=5):
    return _min(_max(int(math.floor((value or 0) + 0.5)), 0), max)


def rating_text(value, max=5, text="{value} of {max}"):
    return text.replace("{value}", str(_num(value or 0)), 1).replace("{max}", str(_num(max)), 1)


# behaviors/tree.js (the Tab stop when the page is rendered: the selected item if it is shown, else the first)
def tree_tab_stop(items, selected=None):
    shown = []

    def walk(lst):
        for i in lst or ():
            shown.append(i["value"])
            if i.get("expanded") and i.get("children"):
                walk(i["children"])

    walk(items)
    if selected in shown:
        return selected
    return shown[0] if shown else None


# Heatmap layouts: the same output as heatmapLayout in packages/core/behaviors/heatmap.js
# (tests/heatmap.test.js compares the two), so the macro draws the same table as the frameworks.
HEATMAP_PRESETS = ["year", "month", "week", "day", "years"]
_HOURS = [f"{h:02d}" for h in range(24)]
_QUARTERS = ["00", "15", "30", "45"]


def _parts(date):
    return [int(p) for p in date.split("-")]


def day_range(first, last, month_names=None):
    """"9–15 March 2026", "30 March – 5 April 2026" or "29 December 2025 – 4 January 2026"."""
    names = month_names or MONTH_NAMES
    y1, m1, d1 = _parts(first)
    y2, m2, d2 = _parts(last)
    if y1 != y2:
        return f"{day_label(first, names)} – {day_label(last, names)}"
    if m1 != m2:
        return f"{d1} {names[m1 - 1]} – {d2} {names[m2 - 1]} {y2}"
    return f"{d1}–{d2} {names[m2 - 1]} {y2}"


def _hm_first(*values):
    """The first value that is not None, as heatmap.js reads ?? (a label of None falls back to the key)."""
    return next((v for v in values if v is not None), None)


def _hm_label(value, fallback):
    if isinstance(value, dict):
        return str(_hm_first(value.get("label"), value.get("key"), fallback))
    return str(_hm_first(value, fallback))


def _hm_key(value, fallback):
    if isinstance(value, dict):
        return str(_hm_first(value.get("key"), value.get("label"), fallback))
    return str(_hm_first(value, fallback))


def heatmap_layout(preset=None, label="", year=None, month=None, date=None, from_year=None, to_year=None, start=None, end=None,
                   rows=(), columns=(), week_start=1, month_names=None, day_names=None):
    """The table a Heatmap draws: {caption, head, rows, nav, current, keys}; see heatmap.js."""
    import datetime
    # Years may come as text from a form or a URL, as in heatmap.js.
    year, from_year, to_year = (None if y is None else int(y) for y in (year, from_year, to_year))
    names = month_names or MONTH_NAMES
    days = day_names or DAY_NAMES

    def caption(period):
        return (f"{label} {period}" if label else period) if period else label

    def add(day, n):
        return _iso(_date(day) + datetime.timedelta(days=n))

    if preset == "year":
        grid = year_weeks(year, week_start, start, end)
        out = {
            "caption": caption(str(year)), "nav": "columns", "current": "date",
            "head": [{"label": names[m["month"] - 1][:3], "span": m["span"]} for m in grid["months"]],
            "rows": [{"label": name[:3], "cells": [({"key": w[row], "label": day_label(w[row], names)} if w[row] else None) for w in grid["weeks"]]}
                     for row, name in enumerate(weekday_order(week_start, days))],
        }
    elif preset == "month":
        y, m = (int(p) for p in month.split("-"))
        out_rows = []
        for week in month_weeks(month, week_start):
            inside = [d for d in week if d]
            a, b = _parts(inside[0])[2], _parts(inside[-1])[2]
            out_rows.append({"label": str(a) if a == b else f"{a}–{b}", "cells": [({"key": d, "label": day_label(d, names)} if d else None) for d in week]})
        out = {"caption": caption(f"{names[m - 1]} {y}"), "nav": "rows", "current": "date",
               "head": [{"label": n[:3], "span": 1} for n in weekday_order(week_start, days)], "rows": out_rows}
    elif preset == "week":
        first = add(date, -((_weekday(_date(date)) - week_start) % 7))
        week = [add(first, i) for i in range(7)]
        out = {
            "caption": caption(day_range(week[0], week[6], names)), "nav": "grid", "current": "time",
            "head": [{"label": h, "span": 1} for h in _HOURS],
            "rows": [{"label": f"{days[_weekday(_date(d))][:3]} {_parts(d)[2]}",
                      "cells": [{"key": f"{d}T{h}", "label": f"{days[_weekday(_date(d))]} {day_label(d, names)}, {h}:00"} for h in _HOURS]} for d in week],
        }
    elif preset == "day":
        out = {
            "caption": caption(day_label(date, names)), "nav": "grid", "current": "time",
            "head": [{"label": f":{q}", "span": 1} for q in _QUARTERS],
            "rows": [{"label": h, "cells": [{"key": f"{date}T{h}:{q}", "label": f"{day_label(date, names)}, {h}:{q}"} for q in _QUARTERS]} for h in _HOURS],
        }
    elif preset == "years":
        years = list(range(from_year, to_year + 1)) if from_year is not None and to_year is not None else []
        out = {
            "caption": caption(str(from_year) if from_year == to_year else f"{from_year}–{to_year}"), "nav": "grid", "current": "date",
            "head": [{"label": n[:3], "span": 1} for n in names],
            "rows": [{"label": str(y), "cells": [{"key": f"{y:04d}-{i + 1:02d}", "label": f"{n} {y}"} for i, n in enumerate(names)]} for y in years],
        }
    else:
        rows, columns = list(rows or []), list(columns or [])
        out = {
            "caption": caption(""), "nav": "grid", "current": "true",
            "head": [{"label": _hm_label(c, i + 1), "span": 1} for i, c in enumerate(columns)],
            "rows": [{"label": _hm_label(r, ri + 1),
                      "cells": [{"key": f"{_hm_key(r, ri + 1)}/{_hm_key(c, ci + 1)}", "label": f"{_hm_label(r, ri + 1)}, {_hm_label(c, ci + 1)}"} for ci, c in enumerate(columns)]}
                     for ri, r in enumerate(rows)],
        }
    out["keys"] = [c["key"] for r in out["rows"] for c in r["cells"] if c]
    if out["nav"] != "grid":
        out["keys"].sort()
    return out


def heatmap_level(value, levels):
    """A value's level: a whole number from 0 to levels - 1."""
    try:
        n = int(float(value or 0))
    except OverflowError:
        n = levels - 1 if float(value) > 0 else 0
    except (TypeError, ValueError):
        n = 0
    return max(0, min(levels - 1, n))


def heatmap_stop(layout, current=None):
    return current if current is not None and current in layout["keys"] else (layout["keys"][0] if layout["keys"] else None)
