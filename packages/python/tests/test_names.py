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


class OldSnakeCaseNamesStillWork(unittest.TestCase):
    """Jinja props use the registry's camelCase names; the few old snake_case ones stay as deprecated aliases."""

    def test_range_slider(self):
        new = render('{% from "joinery/range-slider.jinja" import RangeSlider %}'
                     '{{ RangeSlider("Price", value=[1, 9], lowLabel="From", highLabel="Up to", toText="until") }}')
        old = render('{% from "joinery/range-slider.jinja" import RangeSlider %}'
                     '{{ RangeSlider("Price", value=[1, 9], low_label="From", high_label="Up to", to_text="until") }}')
        self.assertEqual(new, old)
        self.assertIn("Up to", new)
        self.assertNotIn("low_label", old)

    def test_stepper(self):
        steps = [{"label": "Cart"}, {"label": "Pay"}]
        new = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper(steps, 1, countText="{n}/{total}", doneLabel="ok") }}', steps=steps)
        old = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper(steps, 1, count_text="{n}/{total}", done_label="ok") }}', steps=steps)
        self.assertEqual(new, old)
        self.assertIn("2/2", new)
        self.assertIn("(ok)", new)

    def test_new_name_wins_and_old_one_warns(self):
        source = '{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper([{"label": "A"}, {"label": "B"}], 1, doneLabel="NEW", done_label="OLD") }}'
        self.assertIn("(NEW)", render(source))
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always")
            joinery.environment().from_string(source).render()
        self.assertTrue(any(issubclass(w.category, DeprecationWarning) for w in caught))

    def test_sandboxed_environment(self):
        from jinja2.sandbox import ImmutableSandboxedEnvironment
        env = ImmutableSandboxedEnvironment()
        joinery.setup(env)
        html = render('{% from "joinery/stepper.jinja" import Stepper %}{{ Stepper([{"label": "A"}], 0) }}', env=env)
        self.assertIn("jn-stepper", html)


if __name__ == "__main__":
    unittest.main()
