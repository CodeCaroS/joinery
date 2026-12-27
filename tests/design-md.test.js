// DESIGN.md (#122) is generated: it must match the tokens and the registry, parse as YAML, follow the
// section order of the Google Labs spec (version alpha), and every {reference} must point at a value.
import { python } from "./python.js";
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { designMd, VOICE_CHECKS, VOICE_RULES } from "../scripts/design-md.mjs";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { loadThemes, loadTokens } from "../scripts/tokens-lib.mjs";

const root = new URL("../", import.meta.url);
const read = p => readFileSync(new URL(p, root), "utf8");
const reg = loadRegistry();
const version = JSON.parse(read("package.json")).version;
const themes = loadThemes();
const SECTIONS = ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Shapes",
  "Motion & Micro-interaction", "Voice & Content Strategy", "Components", "Do's and Don'ts"];

const frontMatter = text => JSON.parse(execFileSync(python(), ["-I", "-c",
  "import json, sys, yaml; print(json.dumps(yaml.safe_load(sys.stdin.read().split('---\\n')[1])))"], { input: text }).toString());
const at = (tree, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), tree);

describe("DESIGN.md", () => {
  test("root DESIGN.md is the plain theme and up to date (run npm run docs)", () => {
    expect(read("DESIGN.md")).toBe(designMd(themes[0], reg, loadTokens(), version));
  });

  for (const th of themes) {
    describe(th.name, () => {
      const text = read(`packages/core/design/${th.name}/DESIGN.md`);
      test("is up to date (run npm run docs)", () => {
        expect(text).toBe(designMd(th, reg, loadTokens(), version));
      });
      test("has the spec's sections in order", () => {
        expect([...text.matchAll(/^## (.+)$/gm)].map(m => m[1])).toEqual(SECTIONS);
      });
      test("front matter parses, has primary, and every reference resolves to a value", () => {
        const fm = frontMatter(text);
        expect(fm.version).toBe("alpha");
        expect(fm.colors.primary).toBe(th.colors.ink[0]);
        const bad = [];
        for (const [name, comp] of Object.entries(fm.components)) {
          for (const [k, v] of Object.entries(comp)) {
            const m = /^\{(.+)\}$/.exec(v);
            if (m && at(fm, m[1]) === undefined) bad.push(`${name}.${k}: ${v}`);
          }
        }
        expect(bad).toEqual([]);
        const colors = Object.values(fm.colors).flatMap(v => (typeof v === "object" ? Object.values(v) : [v]));
        expect(colors.filter(c => !/^(#[0-9a-f]{3,8}|transparent)$/i.test(c))).toEqual([]);
      });
    });
  }

  // The component tokens and the motion roles are written in scripts/design-md.mjs; these tie them to the CSS.
  test("component tokens match button.css and text-field.css", () => {
    const button = read("packages/core/css/components/button.css");
    const field = read("packages/core/css/components/text-field.css");
    for (const decl of ["background: var(--jn-color-ink); color: var(--jn-color-paper)", "border-radius: var(--jn-radius-m)", "min-height: var(--jn-size-target)",
      ".jn-button--secondary { background: var(--jn-color-paper); color: var(--jn-color-ink); }"]) expect(button).toContain(decl);
    for (const decl of ["min-height: var(--jn-size-target)", "border-radius: var(--jn-radius-m)", "background: var(--jn-color-paper)"]) expect(field).toContain(decl);
  });
  test("motion roles match the surfaces' CSS", () => {
    for (const f of ["dialog", "popover", "menu"]) expect(read(`packages/core/css/components/${f}.css`)).toMatch(/opacity var\(--jn-motion-fast\)/);
    for (const f of ["bottom-sheet", "drawer"]) expect(read(`packages/core/css/components/${f}.css`)).toContain("translate var(--jn-motion-slow)");
  });
  test("voice rules name anti-pattern checks that exist", () => {
    const ids = reg.byId.get("anti-patterns").checks.map(k => k.id);
    expect(VOICE_CHECKS.filter(id => !ids.includes(id))).toEqual([]);
    // Picked by index: if a rule moves, the picked text must still be about words.
    const picked = Object.entries(VOICE_RULES).flatMap(([id, picks]) => picks.map(i => reg.byId.get(id).rules[i]?.text ?? ""));
    expect(picked.filter(t => !/label|consequence|Buttons describe|status|Teach|next task/i.test(t))).toEqual([]);
  });

  test("the core package ships the design folder", () => {
    expect(JSON.parse(read("packages/core/package.json")).files).toContain("design");
  });
});

describe("skills/joinery/SKILL.md", () => {
  const skill = read("skills/joinery/SKILL.md");
  test("has Agent Skills front matter", () => {
    const fm = frontMatter(skill);
    expect(fm.name).toBe("joinery");
    expect(fm.description.length).toBeLessThanOrEqual(1024);
  });
  test("names only components that exist", () => {
    const names = new Set(reg.elements.filter(e => e.kind === "component" && e.status !== "planned").map(e => e.name));
    const named = [...skill.matchAll(/\*\*([A-Z][A-Za-z]+)\*\*/g)].map(m => m[1]).filter(n => !["Operate", "Read", "Persuade"].includes(n));
    expect(named.filter(n => !names.has(n))).toEqual([]);
  });
});
