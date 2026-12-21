// Every theme in tokens/themes/ keeps the contrast promises of the color foundation, in light and dark,
// and a theme made by createTheme from any accent keeps them too.
import { describe, expect, test } from "vitest";
import { loadThemes } from "../scripts/tokens-lib.mjs";
import { CONTRAST_PAIRS, SHADOW_RAISED, contrast, createTheme, themeCss, hexToOklch, oklchToHex, tintShadowColor } from "../packages/core/behaviors/create-theme.js";
import { loadTokens } from "../scripts/tokens-lib.mjs";

export const ratio = contrast;
const themes = loadThemes();

describe.each(themes.map(t => [t.name, t]))("theme %s", (_, theme) => {
  for (const [scheme, i] of [["light", 0], ["dark", 1]]) {
    test.each(CONTRAST_PAIRS)(`${scheme}: %s on %s >= %s (%s)`, (fg, bg, min) => {
      if (theme.colors[fg][i] === "transparent") return;
      expect(contrast(theme.colors[fg][i], theme.colors[bg][i])).toBeGreaterThanOrEqual(min);
    });
  }
});

// #84: dark mode is a dark grey or a deep tint of the brand, not black: pure black under light text smears
// on OLED screens and makes raised surfaces hard to tell apart. Only the contrast theme is black on purpose.
test.each(themes.filter(t => t.name !== "contrast").map(t => [t.name, t]))("%s: dark paper is not pure black", (_, theme) => {
  expect(theme.colors.paper[1].toLowerCase()).not.toBe("#000000");
});

describe("createTheme", () => {
  test("OKLCH round trip keeps sRGB colors", () => {
    for (const hex of ["#457b9d", "#e63946", "#fca311", "#111111", "#ffffff", "#00e5ff"]) expect(oklchToHex(hexToOklch(hex))).toBe(hex);
  });
  // Twelve hues at three chroma levels, as someone might pick them: every result passes every pair.
  const accents = [];
  for (let h = 0; h < 360; h += 30) for (const [l, c] of [[0.55, 0.2], [0.75, 0.15], [0.4, 0.05]]) accents.push(oklchToHex({ l, c, h }));
  test.each(accents)("a theme from %s passes every contrast pair", accent => {
    const theme = createTheme({ name: "custom", accent });
    for (const i of [0, 1]) for (const [fg, bg, min] of CONTRAST_PAIRS) {
      if (theme.colors[fg][i] === "transparent") continue;
      expect(contrast(theme.colors[fg][i], theme.colors[bg][i]), `${fg} on ${bg}, ${i ? "dark" : "light"}`).toBeGreaterThanOrEqual(min);
    }
  });
  test("themeCss writes a data-theme block and refuses anything that isn't a color or a plain font stack", () => {
    const theme = createTheme({ name: "shop", accent: "#e63946", font: "Inter, system-ui" });
    const css = themeCss(theme);
    expect(css).toMatch(/^:root\[data-theme="shop"\] \{/);
    expect(css).toContain("--jn-font-sans: Inter, system-ui;");
    expect(() => themeCss({ ...theme, font: "x; } body { display: none" })).toThrow();
    expect(() => themeCss({ ...theme, colors: { ...theme.colors, ink: ["red;}", "#000000"] } })).toThrow();
    expect(() => createTheme({ name: "Bad Name", accent: "#000000" })).toThrow();
  });
  test("the raised shadow takes the theme's light ink at the token's strength, black in dark mode (#210)", () => {
    expect(loadTokens().shadow.raised).toBe(SHADOW_RAISED);
    const blue = themeCss({ ...createTheme({ name: "shop", accent: "#e63946" }), name: "shop" });
    const ink = createTheme({ name: "shop", accent: "#e63946" }).colors.ink[0].slice(0, 7);
    expect(blue).toContain(`--jn-shadow-raised: 0 16px 48px 0 light-dark(${ink}2e, #0000002e);`);
    expect(tintShadowColor("#0000002e", "transparent")).toBe("#0000002e");
  });
  test("a theme's corners set s, m and l together and nothing else (#83)", () => {
    const sharp = themeCss(createTheme({ name: "shop", accent: "#e63946", corners: "sharp" }));
    expect(sharp).toContain("--jn-radius-s: 0px;");
    expect(sharp).toContain("--jn-radius-l: 0px;");
    expect(sharp).not.toContain("radius-round");
    expect(themeCss(createTheme({ name: "shop", accent: "#e63946", corners: "round" }))).toContain("--jn-radius-m: 12px;");
    expect(themeCss(createTheme({ name: "shop", accent: "#e63946" }))).not.toContain("radius");
    expect(() => createTheme({ name: "shop", accent: "#e63946", corners: "pill" })).toThrow();
    expect(() => themeCss({ ...createTheme({ name: "shop", accent: "#e63946" }), corners: "x; } body {" })).toThrow();
  });
});

// The scrim floor under text on photos: 74 % of --jn-photo-scrim over the brightest photo (white) must
// still give --jn-photo-text 4.5:1.
test("text on the scrim passes 4.5:1 even on a white photo", async () => {
  const { readFileSync } = await import("node:fs");
  const tokens = JSON.parse(readFileSync("tokens/tokens.json", "utf8")).photo;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = c => { const [r, g, b] = c.map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const floor = rgb(tokens.scrim.$value).map(v => v * 0.74 + 1 * 0.26); // color-mix in srgb over white
  const [a, b] = [lum(rgb(tokens.text.$value)), lum(floor)].sort((x, y) => y - x);
  expect((a + 0.05) / (b + 0.05)).toBeGreaterThanOrEqual(4.5);
});
