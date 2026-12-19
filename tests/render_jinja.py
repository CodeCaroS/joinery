"""Renders every registry example with the Jinja macros and prints {component: {example: html}} as JSON.
Run by tests/parity.test.js, which compares the result with the documented HTML like the other frameworks."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "packages" / "python" / "src"))

from markupsafe import Markup, escape  # noqa: E402

import joinery  # noqa: E402

env = joinery.environment()
out = {}
for path in sorted((ROOT / "registry" / "components").glob("*.json")):
    element = json.loads(path.read_text())
    macro = getattr(env.get_template(f"joinery/{element['id']}.jinja").module, element["name"])
    rendered = {}
    for example in element["examples"]:
        child, text = example.get("child"), example.get("text")
        if child:
            attrs = ' type="button"' if child["tag"] == "button" else ""
            inner = Markup(f"<{child['tag']}{attrs}>{escape(child['text'])}</{child['tag']}>")
        else:
            inner = escape(text) if text else None
        props = {("class_" if k == "class" else k): v for k, v in example.get("props", {}).items()}
        rendered[example["name"]] = str(macro(**props, caller=(lambda inner=inner: inner) if inner is not None else None))
    out[element["name"]] = rendered
json.dump(out, sys.stdout, ensure_ascii=False)
