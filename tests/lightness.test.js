// Token tiers (#25): the neutrals of every theme are a lightness scale in OKLCH, the space where equal
// steps look equal. From the page outwards (paper, soft, line, quiet, ink) each step moves away from the
// paper by a visible amount, in light and in dark, so a surface never reads darker than its border or a
// hint brighter than the text. createTheme builds its neutrals on the same scale.
import { describe, expect, test } from "vitest";
import { loadThemes } from "../scripts/tokens-lib.mjs";
import { createTheme, hexToOklch } from "../packages/core/behaviors/create-theme.js";

const SCALE = ["paper", "soft", "line", "quiet", "ink"];
const STEP = 0.015; // the smallest lightness step between neighbors (soft sits just off the paper)

function steps(colors, dark) {
  const l = SCALE.map(k => hexToOklch(colors[k]).l);
  return l.slice(1).map((v, i) => (dark ? v - l[i] : l[i] - v));
}

const themes = [...loadThemes(), createTheme({ name: "made", accent: "#0b6e4f" }), createTheme({ name: "made-pink", accent: "#e0447a" })];
describe.each(themes.map(t => [t.name, t]))("theme %s", (_, theme) => {
  for (const [scheme, i] of [["light", 0], ["dark", 1]]) {
    test(`${scheme}: ${SCALE.join(", ")} step away from the paper in OKLCH lightness`, () => {
      const colors = Object.fromEntries(SCALE.map(k => [k, theme.colors[k][i]]));
      for (const [j, d] of steps(colors, i === 1).entries()) expect(d, `${SCALE[j]} -> ${SCALE[j + 1]}`).toBeGreaterThanOrEqual(STEP);
    });
  }
});
