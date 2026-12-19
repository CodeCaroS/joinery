// Checks the contrast claims made in tokens.json and the color foundation, in both themes and both schemes.
import { describe, expect, test } from "vitest";
import { loadTokens, flatten, THEMES } from "../scripts/tokens-lib.mjs";

const colors = Object.fromEntries(flatten(loadTokens()).filter(t => t.themes).map(t => [t.name.replace("color-", ""), t.themes]));
const lum = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [foreground, background, minimum ratio, why]
const PAIRS = [
  ["ink", "paper", 4.5, "body text"],
  ["ink", "soft", 4.5, "text on recessed surfaces"],
  ["quiet", "paper", 4.5, "secondary text"],
  ["quiet", "soft", 4.5, "secondary text on recessed surfaces"],
  ["marker-text", "marker", 4.5, "text on the marker"],
  ["on-accent", "accent", 4.5, "pressed segment, filled controls"],
  ["paper", "ink", 4.5, "primary button label"],
  ["error", "paper", 4.5, "error text and danger button"],
  ["ink", "raised", 4.5, "text on dialogs and sheets"],
  ["quiet", "raised", 4.5, "secondary text on dialogs and sheets"],
  ["error", "raised", 4.5, "error text in dialogs"],
  ["ok", "paper", 4.5, "success text"],
  ["accent", "paper", 3, "running status, progress fill, rail marker (non-text)"],
  ["quiet", "paper", 3, "text field border (non-text)"],
];

describe.each(THEMES)("theme %s", theme => {
  for (const [scheme, i] of [["light", 0], ["dark", 1]]) {
    test.each(PAIRS)(`${scheme}: %s on %s >= %s (%s)`, (fg, bg, min) => {
      expect(ratio(colors[fg][theme][i], colors[bg][theme][i])).toBeGreaterThanOrEqual(min);
    });
  }
});
