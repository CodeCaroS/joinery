// What goes to npm: four packages under @codecaros, one version, built React and Vue code that
// renders exactly what the sources render, and nothing in the tarballs that isn't meant to ship.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { normalize } from "./normalize.js";
import { makeRenderers } from "./render.js";
import * as Svelte from "@codecaros/joinery-svelte";
import * as React from "../packages/react/dist/index.js";
import * as Vue from "../packages/vue/dist/index.js";

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const root = read("package.json");
const names = ["core", "react", "vue", "svelte"];
const pkgs = Object.fromEntries(names.map(n => [n, read(`packages/${n}/package.json`)]));

describe.each(names)("@codecaros/joinery-%s", name => {
  const pkg = pkgs[name];
  test("has the release version and the scope", () => {
    expect(pkg.name).toBe(`@codecaros/joinery-${name}`);
    expect(pkg.version).toBe(root.version);
  });
  test("depends on core at exactly the same version", () => {
    if (name !== "core") expect(pkg.dependencies["@codecaros/joinery-core"]).toBe(root.version);
  });
  test("is published publicly, with provenance, from its own folder of the repository", () => {
    expect(pkg.publishConfig).toEqual({ access: "public", provenance: true });
    expect(pkg.repository.directory).toBe(`packages/${name}`);
    // Core ships the Solar icon path data (CC BY 4.0); the framework packages import it from core.
    expect(pkg.license).toBe(name === "core" ? "MIT AND CC-BY-4.0" : "MIT");
  });
  test("every export points at a file", () => {
    const values = v => (typeof v === "string" ? [v] : Object.values(v).flatMap(values));
    const targets = values(pkg.exports).filter(t => !t.includes("*"));
    for (const t of targets) expect(existsSync(new URL(`../packages/${name}/${t}`, import.meta.url)), t).toBe(true);
  });
});

test("the Python package has the same version", () => {
  const pyproject = readFileSync(new URL("../packages/python/pyproject.toml", import.meta.url), "utf8");
  expect(pyproject.match(/^version = "(.*)"$/m)[1]).toBe(root.version);
  expect(pyproject).toMatch(/^name = "codecaros-joinery"$/m);
});

test("the tarballs hold only what ships", () => {
  // Under npm run, npm_execpath is npm's own script: on Windows the command is npm.cmd, which can't be run directly.
  const [command, ...first] = process.env.npm_execpath?.endsWith(".js") ? [process.execPath, process.env.npm_execpath] : ["npm"];
  const packs = JSON.parse(execFileSync(command, [...first, "pack", "--dry-run", "--json", "--workspaces", "--ignore-scripts"],
    { cwd: new URL("..", import.meta.url), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  for (const pack of packs) {
    const files = pack.files.map(f => f.path);
    expect(files, pack.name).toContain("LICENSE");
    expect(files, pack.name).toContain("README.md");
    expect(files.filter(f => /\.(jsx|vue)$/.test(f)), pack.name).toEqual([]);
    expect(files.filter(f => /(^|\/)(test|tests|node_modules)\/|\.test\.|\.feature$/.test(f)), pack.name).toEqual([]);
  }
});

// The parity test checks the sources; this checks that the build didn't change what they render.
const built = makeRenderers({ React, Vue, Svelte });
const components = loadRegistry().elements.filter(e => e.kind === "component");
describe.each(components.map(c => [c.name, c]))("%s from dist", (_, el) => {
  for (const ex of el.examples) {
    test.each(["react", "vue"])(`${ex.name} (%s)`, async fw => {
      expect(normalize(await built[fw](el, ex))).toBe(normalize(ex.html));
    });
  }
});
