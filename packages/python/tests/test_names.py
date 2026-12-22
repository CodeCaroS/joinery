import sys
import unittest
import warnings
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

import joinery  # noqa: E402


def render(source, env=None, **values):
    env = env or joinery.environment()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return env.from_string(source).render(**values)


class CamelCaseNames(unittest.TestCase):
    """Jinja props use the registry's camelCase names; the old snake_case aliases were removed in 0.50.0."""

    def test_range_slider(self):
        html = render('{% from "joinery/range-slider.jinja" import RangeSlider %}'
                      '{{ RangeSlider("Price", value=[1, 9], lowLabel="From", highLabel="Up to", toText="until") }}')
        self.assertIn('aria-label="Up to"', html)
        self.assertIn('data-to="until"', html)

    def test_stepper(self):
        steps = [{"label": "Cart"}, {"label": "Pay"}]
        html = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper(steps, 1, countText="{n}/{total}", doneLabel="ok") }}', steps=steps)
        self.assertIn("2/2", html)
        self.assertIn("(ok)", html)

    def test_old_name_no_longer_changes_the_words(self):
        html = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper([{"label": "A"}, {"label": "B"}], 1, done_label="OLD") }}')
        self.assertIn("(done)", html)
        self.assertNotIn("(OLD)", html)

    def test_sandboxed_environment(self):
        from jinja2.sandbox import ImmutableSandboxedEnvironment
        env = ImmutableSandboxedEnvironment()
        joinery.setup(env)
        html = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper([{"label": "A"}], 0) }}', env=env)
        self.assertIn("jn-stepper", html)


if __name__ == "__main__":
    unittest.main()
