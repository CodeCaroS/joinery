// Global setup for the behavior project: the browser can't run Python, so every component a scenario
// mounts (each "Given the X with:" in registry/components/*.feature) is rendered by the Jinja macros
// here, in Node, and handed to the browser with provide("jinja", { "<Name> <props json>": html }).
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { codeOf, treeOf } from "../../scripts/example-code.mjs";
import { loadRegistry } from "../../scripts/registry-lib.mjs";
import { parseFeature } from "../../scripts/gherkin-lib.mjs";
import { renderJinjaList } from "../render-jinja.js";
import { buildTailwind, inlineImports } from "../tailwind-css.js";

import { CASES } from "./forced-colors-cases.js";
import { jinjaKey } from "./jinja-key.js";

export default async function setup({ provide }) {
  const dir = new URL("../../registry/components/", import.meta.url);
  const items = new Map();
  const add = (name, { props, text, child }) => items.set(jinjaKey(name, { props, text, child }), { name, props, text, child });
  for (const file of readdirSync(dir).filter(f => f.endsWith(".feature"))) {
    const feature = parseFeature(readFileSync(new URL(file, dir), "utf8"), file);
    for (const scenario of feature.scenarios) {
      for (const step of scenario.steps) {
        const given = /^the (\w+) with:$/.exec(step.text);
        if (given) add(given[1], JSON.parse(step.docString));
      }
    }
  }
  // The registry examples, and each one open where the component can open (tests/behavior/a11y.test.js).
  for (const file of readdirSync(dir).filter(f => f.endsWith(".json"))) {
    const el = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
    const opens = (el.props ?? []).some(p => p.name === "open");
    for (const ex of el.examples) {
      add(el.name, ex);
      if (opens) add(el.name, { ...ex, props: { ...ex.props, open: true } });
    }
  }
  // The states forced-colors.test.js checks.
  for (const [name, example] of Object.values(CASES)) add(name, example);
  const html = renderJinjaList([...items.values()]);
  // joinery alone and with Tailwind 4, each as one stylesheet (tests/behavior/tailwind.test.js).
  const css = path => new URL(`../../packages/core/css/${path}`, import.meta.url);
  provide("styles", { joinery: inlineImports(css("joinery.css")), tailwind: await buildTailwind(["p-4", "bg-soft", "rounded-md", "dark:bg-marker", "flex", "print:inline-flex"]) });
  // The React code the docs show, as files the browser can load (tests/behavior/shown-code.test.js).
  const shown = new URL("../../.examples-browser/", import.meta.url);
  rmSync(shown, { recursive: true, force: true });
  mkdirSync(shown);
  const { elements } = loadRegistry();
  const byName = new Map(elements.filter(e => e.kind === "component").map(e => [e.name, e]));
  const trees = [...[...byName.values()].filter(el => el.model).flatMap(el => el.examples.map((ex, i) => [`${el.id}-${i + 1}`, treeOf(el, ex)])), ...elements.filter(e => e.body).map(el => [el.id, el.body])];
  for (const [file, tree] of trees) writeFileSync(new URL(`${file}.jsx`, shown), codeOf(tree, byName).react);
  provide("shown", trees.map(([file]) => file));
  provide("jinja", Object.fromEntries([...items.keys()].map((key, i) => [key, html[i]])));
  return () => rmSync(shown, { recursive: true, force: true });
}
