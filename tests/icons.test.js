// Swapping icons (#221) and icons an app passes itself (#220), in the four integrations.
import { python } from "./python.js";
import { afterEach, describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { h } from "vue";
import { createRawSnippet } from "svelte";
import { execFileSync } from "node:child_process";
import { setIcons, iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
import { ICON_PATHS } from "@codecaros/joinery-core/behaviors/icon-paths.js";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { renderers } from "./render.js";
import { normalize } from "./normalize.js";

const FA = { prefix: "fas", iconName: "xmark", icon: [384, 512, ["close"], "f00d", "M1 2L3 4"] };
const runPython = code => execFileSync(python(), ["-c", code], { env: { ...process.env, PYTHONPATH: "packages/python/src" }, encoding: "utf8" });
afterEach(() => setIcons({ close: undefined, check: undefined, rocket: undefined }));

describe("setIcons", () => {
  test("takes an icon font's classes, Font Awesome's objects, own paths and stroke paths", () => {
    setIcons({ close: FA, check: "fa-solid fa-check", rocket: { viewBox: "0 0 16 16", paths: ["M0 0"], filled: true } });
    expect(iconDrawing("close")).toEqual({ viewBox: "-43 -43 470 598", paths: ["M1 2L3 4"], filled: true });
    expect(iconDrawing("check")).toEqual({ className: "fa-solid fa-check" });
    expect(iconDrawing("rocket")).toEqual({ viewBox: "0 0 16 16", paths: ["M0 0"], filled: true });
    expect(iconDrawing("add")).toEqual({ viewBox: "0 0 24 24", paths: ICON_PATHS.add, filled: false });
    expect(iconDrawing("constructor")).toBeNull();
  });

  test.each(Object.keys(renderers))("changes Icon and iconStart (%s)", async fw => {
    setIcons({ close: FA, check: "fa-solid fa-check" });
    const icon = props => renderers[fw]({ name: "Icon" }, { props });
    expect(normalize(await icon({ name: "close" }))).toContain('class="jn-icon jn-icon--filled"');
    expect(normalize(await icon({ name: "check", label: "Done" }))).toMatch(/<i (?=.*class="fa-check fa-solid")(?=.*role="img")(?=.*aria-label="Done")/);
    expect(await renderers[fw]({ name: "Button" }, { props: { iconStart: "check" }, text: "Go" })).toContain("fa-solid fa-check");
  });

  test("joinery.setup(icons=...) does the same in Jinja", () => {
    const out = runPython(`
import joinery
env = joinery.environment(icons={"close": {"icon": [384, 512, [], "f00d", "M1 2L3 4"]}, "check": "fa-solid fa-check"})
print(env.from_string('{% from "joinery/icon.jinja" import Icon %}{% from "joinery/button.jinja" import Button %}{{ Icon("close") }}{{ Icon("add") }}{% call Button(iconStart="check") %}Go{% endcall %}').render())
print("fa-solid" in joinery.environment().from_string('{% from "joinery/icon.jinja" import Icon %}{{ Icon("check") }}').render())`);
    expect(out).toContain('class="jn-icon jn-icon--filled" viewBox="-43 -43 470 598"');
    expect(out).toContain(ICON_PATHS.add[0]);
    expect(out).toContain('<i class="fa-solid fa-check" aria-hidden="true"></i>');
    expect(out.trim().endsWith("False")).toBe(true);
  });
});

describe("An icon can be any element", () => {
  const own = { react: createElement("i", { className: "own" }), vue: h("i", { class: "own" }), svelte: createRawSnippet(() => ({ render: () => '<i class="own"></i>' })) };
  test.each(Object.keys(own))("in a Button and a NavRail (%s)", async fw => {
    expect(await renderers[fw]({ name: "Button" }, { props: { iconEnd: own[fw] }, text: "Go" })).toMatch(/jn-icon-slot--end[^>]*>(<!--.*?-->)*<i class="own">/);
    expect(await renderers[fw]({ name: "NavRail" }, { props: { label: "Main", items: [{ href: "/", label: "Home", icon: own[fw] }] } })).toMatch(/jn-rail__icon[^>]*>(<!--.*?-->)*<i class="own">/);
  });
  test("in Jinja: Markup is kept, plain text is escaped", () => {
    const out = runPython(`
import joinery
from markupsafe import Markup
t = joinery.environment().from_string('{% from "joinery/button.jinja" import Button %}{% call Button(iconStart=a, iconEnd=b) %}Go{% endcall %}')
print(t.render(a=Markup('<i class="own"></i>'), b='<i>'))`);
    expect(out).toContain('<i class="own"></i>');
    expect(out).toContain("&lt;i&gt;");
  });
});

test("the glyphs in icons.css are the ones the icons foundation lists, and the Font Awesome set covers them", () => {
  const { byId } = loadRegistry();
  const { glyphs, glyphSettings } = byId.get("icons");
  const css = readFileSync("packages/core/css/icons.css", "utf8"), set = readFileSync("packages/core/css/icon-sets/font-awesome.css", "utf8");
  const defined = Object.fromEntries([...css.matchAll(/--jn-glyph-([a-z-]+): "(.*?)"/g)].map(m => [m[1], m[2].replace(/\\([0-9A-F]{4})/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))]));
  expect(defined).toEqual(Object.fromEntries(glyphs.map(g => [g.name, g.default])));
  const names = [...set.matchAll(/--jn-glyph-([a-z-]+):/g)].map(m => m[1]);
  expect([...glyphs, ...glyphSettings].map(g => g.name).filter(n => !names.includes(n))).toEqual(["separator"]);
});
