import unittest

import joinery


class ThemesTest(unittest.TestCase):
    def test_built_in_themes_are_listed_with_plain_first(self):
        values = [t["value"] for t in joinery.THEMES]
        self.assertEqual(values[0], "plain")
        self.assertIn("contrast", values)

    def test_theme_switch_offers_them_by_default(self):
        env = joinery.environment()
        macro = env.get_template("joinery/theme-switch.jinja").module.ThemeSwitch
        html = str(macro())
        for theme in joinery.THEMES:
            self.assertIn(f'data-value="{theme["value"]}"', html)


if __name__ == "__main__":
    unittest.main()
