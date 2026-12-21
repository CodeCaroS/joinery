// The Design Tokens Format Module 2025.10 export (packages/core/design/<theme>/<scheme>.tokens.json):
// every file is valid, matches what build-docs would write, and leaves out only tokens the format
// cannot express.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { loadTokens, loadThemes, flatten } from "../scripts/tokens-lib.mjs";
import { dtcg, problems, convert, color } from "../scripts/dtcg.mjs";

const tree = loadTokens();
const version = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const themes = loadThemes();

describe("tokens.json", () => {
  test("every token except icon-size has a $type, on itself or its group", () => {
    const untyped = [];
    for (const [group, entries] of Object.entries(tree)) {
      if (group.startsWith("$")) continue;
      for (const [key, raw] of Object.entries(entries)) {
        if (key.startsWith("$")) continue;
        if (!((typeof raw === "object" && raw.$type) || entries.$type)) untyped.push(`${group}-${key}`);
      }
    }
    expect(untyped).toEqual(["icon-size"]);
  });
});

describe.each(themes.map(t => [t.name, t]))("theme %s", (_, theme) => {
  for (const scheme of ["light", "dark"]) {
    const { file, skipped } = dtcg(tree, theme, scheme, version);
    test(`${scheme}: valid 2025.10`, () => expect(problems(file)).toEqual([]));
    test(`${scheme}: only icon-size and transparent colors left out`, () => {
      const transparent = Object.entries(theme.colors).filter(([, v]) => v[scheme === "dark" ? 1 : 0] === "transparent").map(([k]) => `color-${k}`);
      expect(skipped.sort()).toEqual(["icon-size", ...transparent].sort());
      const exported = Object.entries(file).filter(([k]) => !k.startsWith("$"))
        .flatMap(([g, v]) => Object.keys(v).filter(k => !k.startsWith("$")).map(k => `${g}-${k}`));
      expect(exported.length + skipped.length).toBe(flatten(tree, themes).length);
    });
    test(`${scheme}: the checked-in file is up to date`, () => {
      const onDisk = JSON.parse(readFileSync(new URL(`../packages/core/design/${theme.name}/${scheme}.tokens.json`, import.meta.url), "utf8"));
      expect(onDisk).toEqual(file);
    });
  }
});

describe("convert", () => {
  test("values", () => {
    expect(convert("dimension", "0.875rem")).toEqual({ value: 0.875, unit: "rem" });
    expect(convert("duration", "120ms")).toEqual({ value: 120, unit: "ms" });
    expect(convert("cubicBezier", "cubic-bezier(.2, 0, 0, 1)")).toEqual([0.2, 0, 0, 1]);
    expect(convert("fontFamily", 'system-ui, "Segoe UI", sans-serif')).toEqual(["system-ui", "Segoe UI", "sans-serif"]);
    expect(convert("fontWeight", "700")).toBe(700);
    expect(convert("shadow", "0 16px 48px 0 #0000002e")).toEqual({
      color: { colorSpace: "srgb", components: [0, 0, 0], hex: "#000000", alpha: 0.1804 },
      offsetX: { value: 0, unit: "px" }, offsetY: { value: 16, unit: "px" }, blur: { value: 48, unit: "px" }, spread: { value: 0, unit: "px" },
    });
    expect(color("#0000001f")).toEqual({ colorSpace: "srgb", components: [0, 0, 0], hex: "#000000", alpha: 0.1216 });
    expect(color("#fff")).toEqual({ colorSpace: "srgb", components: [1, 1, 1], hex: "#ffffff" });
  });
  test("refuses what the format cannot hold", () => {
    expect(() => convert("dimension", "1.25em")).toThrow();
    expect(() => convert("duration", "fast")).toThrow();
    expect(() => convert("cubicBezier", "cubic-bezier(2, 0, 0, 1)")).toThrow();
    expect(() => color("red")).toThrow();
    expect(() => convert("shadow", "0 4px 8px red")).toThrow();
  });
  test("the validator catches a wrong value", () => {
    expect(problems({ a: { $type: "dimension", $value: "4px" } })).toHaveLength(1);
    expect(problems({ g: { $type: "duration", a: { $value: { value: 1, unit: "ms" } } } })).toEqual([]);
  });
});

test("the light export tints the shadow with the theme's ink, as tokens.css does (#210)", () => {
  const blue = themes.find(t => t.name === "blue");
  expect(dtcg(tree, blue, "light", version).file.shadow.raised.$value.color.hex).toBe("#1d3557");
  expect(dtcg(tree, blue, "dark", version).file.shadow.raised.$value.color.hex).toBe("#000000");
});
