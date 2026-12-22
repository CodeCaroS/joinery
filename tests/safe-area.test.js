// Layout: what is fixed or stuck to an edge keeps clear of the notch and the home indicator (#223).
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = name => readFileSync(`packages/core/css/components/${name}.css`, "utf8");

test.each([
  ["bottom-bar", ["bottom", "left", "right"]],
  ["drawer", ["top", "bottom", "left", "right"]],
  ["skip-link", ["top", "left", "right"]],
  ["filter-bar", ["top"]],
])("%s uses the safe area insets of its edges", (name, sides) => {
  for (const side of sides) expect(css(name)).toContain(`env(safe-area-inset-${side}`);
});
