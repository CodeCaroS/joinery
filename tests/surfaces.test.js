// #223: promises of the color and elevation foundations that no other test held.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { loadThemes, loadTokens } from "../scripts/tokens-lib.mjs";
import { contrast } from "../packages/core/behaviors/create-theme.js";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const DIR = "packages/core/css/components/";
const files = readdirSync(new URL(`../${DIR}`, import.meta.url)).filter(f => f.endsWith(".css"));
const themes = loadThemes();

test.each(themes.map(t => [t.name, t]))("%s: light paper is white, and raised stands out from dark paper", (_, theme) => {
  expect(theme.colors.paper[0]).toBe("#ffffff");
  expect(contrast(theme.colors.raised[1], theme.colors.paper[1])).toBeGreaterThanOrEqual(1.2);
});

// The scrim floor under text on photos, as surfaces.css writes it: still 4.5:1 over a white photo.
test("the scrim floor in surfaces.css carries the photo text on a white photo", () => {
  const alpha = Number(read("packages/core/css/surfaces.css").match(/color-mix\(in srgb, var\(--jn-photo-scrim\) ([\d.]+)%/)[1]) / 100;
  const { scrim, text } = loadTokens().photo;
  const floor = "#" + [1, 3, 5].map(i => Math.round(parseInt(scrim.$value.slice(i, i + 2), 16) * alpha + 255 * (1 - alpha)).toString(16).padStart(2, "0")).join("");
  expect(contrast(text.$value, floor)).toBeGreaterThanOrEqual(4.5);
});

describe("raised surfaces", () => {
  const elevation = JSON.parse(read("registry/foundations/elevation.json"));
  // Every component whose CSS uses the raised color is named by the Elevation foundation.
  test("every file that paints a raised surface belongs to a listed element", () => {
    const listed = new Set(elevation.relations.flatMap(r => JSON.parse(read(`registry/components/${r.target}.json`)).css));
    const painting = files.filter(f => /var\(--jn-color-raised\)/.test(read(DIR + f).replace(/\/\*[\s\S]*?\*\//g, "")));
    expect(painting.filter(f => !listed.has(`components/${f}`))).toEqual([]);
  });
  // The edge is semi-transparent: without padding-box the surface's own fill shows through it.
  test("a raised surface with an alpha edge clips its background to the padding box", () => {
    for (const f of files) for (const [rule] of read(DIR + f).matchAll(/\{[^{}]*\}/g)) {
      if (/var\(--jn-color-edge\)/.test(rule) && /var\(--jn-color-raised\)/.test(rule)) expect(rule, f).toContain("background-clip: padding-box");
    }
  });
});

// #223: brightness() leaves black and white as they are, so a filter is no hover or pressed state.
test("no component shows hover or press with a filter", () => {
  for (const f of files) expect(read(DIR + f).replace(/\/\*[\s\S]*?\*\//g, ""), f).not.toMatch(/brightness\(/);
});
