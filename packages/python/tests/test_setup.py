import sys
import unittest
import warnings
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from jinja2 import DictLoader, Environment, select_autoescape  # noqa: E402

import joinery  # noqa: E402

PAYLOAD = "<img src=x onerror=alert(1)>"
TEMPLATE = '{% from "joinery/toast.jinja" import Toast %}{{ Toast(message=m, open=true) }}'


class SetupEscapesMacros(unittest.TestCase):
    def render(self, env, name):
        env.loader = DictLoader({name: TEMPLATE})
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            joinery.setup(env)
        return env.get_template(name).render(m=PAYLOAD)

    def test_bare_environment(self):
        html = self.render(Environment(), "page.txt")
        self.assertNotIn("<img", html)
        self.assertIn("&lt;img", html)

    def test_flask_style_environment(self):
        # Flask escapes .html, .htm, .xml, .xhtml and .svg only
        env = Environment(autoescape=select_autoescape(["html", "htm", "xml", "xhtml", "svg"]))
        self.assertNotIn("<img", self.render(env, "page.jinja"))

    def test_host_setting_kept_for_own_templates(self):
        env = Environment(autoescape=False)
        with self.assertWarns(UserWarning):
            joinery.setup(env)
        self.assertFalse(env.autoescape("page.txt"))
        self.assertTrue(env.autoescape("joinery/toast.jinja"))

    def test_setup_twice(self):
        env = joinery.setup(joinery.setup(Environment(autoescape=True)))
        self.assertTrue(env.autoescape("joinery/toast.jinja"))

    def test_no_warning_when_the_host_escapes(self):
        with warnings.catch_warnings():
            warnings.simplefilter("error")
            joinery.setup(Environment(autoescape=select_autoescape(["html"])))
            joinery.environment()


if __name__ == "__main__":
    unittest.main()


class PasswordNeverInPage(unittest.TestCase):
    def test_value_is_dropped(self):
        env = joinery.environment()
        env.loader = joinery.loader()
        html = env.from_string(
            '{% from "joinery/password-field.jinja" import PasswordField %}'
            '{{ PasswordField(id="pw", label="Password", value="hunter2-secret") }}'
        ).render()
        self.assertNotIn("hunter2-secret", html)
        self.assertIn('type="password"', html)


class JsonCompact(unittest.TestCase):
    def test_matches_json_stringify(self):
        from joinery.helpers import json_compact

        self.assertEqual(json_compact({"show": "Anzeigen", "hide": "Verbergen"}), '{"show":"Anzeigen","hide":"Verbergen"}')
