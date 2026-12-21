"""The Python helpers behind the macros. Their HTML is checked against the registry in tests/parity.test.js."""
import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "src"))

from markupsafe import Markup  # noqa: E402

import joinery  # noqa: E402
from joinery import helpers  # noqa: E402


class SafeHref(unittest.TestCase):
    def test_keeps_relative_and_safe_schemes(self):
        for href in ["/a", "?page=2", "#top", "https://x.test", "mailto:a@x.test", "tel:+49"]:
            self.assertEqual(helpers.safe_href(href), href)

    def test_drops_script_and_data_urls_even_when_disguised(self):
        for href in ["javascript:alert(1)", "JaVaScRiPt:alert(1)", " java\tscript:alert(1)", "data:text/html,x", "vbscript:x"]:
            self.assertIsNone(helpers.safe_href(href), href)


class Attrs(unittest.TestCase):
    def test_escapes_values_and_skips_none_and_false(self):
        html = helpers.attrs({"title": '"><script>', "hidden": True, "a": None, "b": False})
        self.assertEqual(html, Markup(' title="&#34;&gt;&lt;script&gt;" hidden'))

    def test_rejects_attribute_names_that_could_break_out(self):
        for name in ["onclick=x", "a b", '"x', "x>"]:
            with self.assertRaises(ValueError):
                helpers.attrs({name: "1"})


class Text(unittest.TestCase):
    def test_numbers_and_sizes_read_like_javascript(self):
        self.assertEqual(helpers.fill("Page {page} of {n}", page=2, n=3.0), "Page 2 of 3")
        self.assertEqual(helpers.format_bytes(12_400_000), "12 MB")
        self.assertEqual(helpers.format_bytes(3_000_000_000), "3.0 GB")
        self.assertEqual(helpers.format_bytes(999), "999 B")
        self.assertEqual(helpers.page_window(5, 10), [1, "gap", 4, 5, 6, "gap", 10])

    def test_shortcuts_per_platform(self):
        self.assertEqual(helpers.format_shortcut("Mod+Shift+K", apple=True), "⌘⇧K")
        self.assertEqual(helpers.format_shortcut("Mod+Shift+K"), "Ctrl+Shift+K")
        self.assertEqual(helpers.aria_key_shortcuts("Mod+K", apple=True), "Meta+K")


class Environment(unittest.TestCase):
    def test_autoescapes_text_from_the_app(self):
        env = joinery.environment()
        html = env.from_string('{% from "joinery/button.jinja" import Button %}{% call Button() %}{{ t }}{% endcall %}').render(t="<b>")
        self.assertIn("&lt;b&gt;", html)

    def test_unsafe_links_from_data_lose_their_href(self):
        env = joinery.environment()
        tpl = '{% from "joinery/nav-rail.jinja" import NavRail %}{{ NavRail(label="Main", items=items) }}'
        html = env.from_string(tpl).render(items=[{"href": "javascript:alert(1)", "label": "Home"}])
        self.assertNotIn("javascript", html)


if __name__ == "__main__":
    unittest.main()


class Initials(unittest.TestCase):
    def test_first_and_last_word(self):
        self.assertEqual(helpers.initials("Ada Lovelace"), "AL")
        self.assertEqual(helpers.initials("grace brewster murray hopper"), "GH")
        self.assertEqual(helpers.initials("Grace"), "G")
        self.assertEqual(helpers.initials("  "), "")
        self.assertEqual(helpers.initials(None), "")
