"""Renders components with the Jinja macros (packages/python).

With no arguments: every registry example, printed as {component: {example: html}} for tests/parity.test.js.
With --stdin: a JSON list of {name, props, text?, child?} on stdin, printed as a list of html strings,
for the behavior scenarios (tests/behavior/jinja-setup.js).
With --sources: a JSON list of whole templates on stdin, for tests/example-code.test.js."""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "packages" / "python" / "src"))

from markupsafe import Markup, escape  # noqa: E402

import joinery  # noqa: E402

env = joinery.environment()
elements = {}
for path in sorted((ROOT / "registry" / "components").glob("*.json")):
    element = json.loads(path.read_text())
    elements[element["name"]] = element


def render(name, example):
    macro = getattr(env.get_template(f"joinery/{elements[name]['id']}.jinja").module, name)
    child, text = example.get("child"), example.get("text")
    if child:
        attrs = {**({"type": "button"} if child["tag"] == "button" else {}), **child.get("attrs", {})}
        attr_html = "".join(f' {k}="{escape(v)}"' for k, v in attrs.items())
        void = child["tag"] in ("img", "input", "br", "hr")
        inner = Markup(f"<{child['tag']}{attr_html}>" + ("" if void else f"{escape(child.get('text', ''))}</{child['tag']}>"))
    else:
        inner = escape(text) if text else None
    props = {("class_" if k == "class" else k): v for k, v in (example.get("props") or {}).items()}
    return str(macro(**props, caller=(lambda: inner) if inner is not None else None))


if "--sources" in sys.argv:
    json.dump([env.from_string(source).render() for source in json.load(sys.stdin)], sys.stdout, ensure_ascii=False)
elif "--stdin" in sys.argv:
    json.dump([render(item["name"], item) for item in json.load(sys.stdin)], sys.stdout, ensure_ascii=False)
else:
    json.dump({name: {ex["name"]: render(name, ex) for ex in el["examples"]} for name, el in elements.items()},
              sys.stdout, ensure_ascii=False)
