// START.md stays runnable: every component it imports exists in that package, every Jinja template it
// imports exists, and the versions it states match the packages. The quickstarts themselves were run by
// hand in fresh Vite and FastAPI projects (#93).
import { describe, expect, test } from "vitest";
import { existsSync, readFileSync } from "node:fs";

const start = readFileSync(new URL("../START.md", import.meta.url), "utf8");
const blocks = [...start.matchAll(/```(\w+)\n([\s\S]*?)```/g)].map(m => ({ lang: m[1], code: m[2] }));
const exported = pkg => new Set([...readFileSync(new URL(`../packages/${pkg}/src/index.js`, import.meta.url), "utf8")
  .matchAll(/export \{ (?:default as )?(\w+)/g)].map(m => m[1]));

describe("START.md", () => {
  test("imports only components the packages export", () => {
    const missing = [];
    for (const { code } of blocks) {
      for (const m of code.matchAll(/import \{([^}]+)\} from "@codecaros\/joinery-(react|vue|svelte)"/g)) {
        const names = exported(m[2]);
        for (const n of m[1].split(",").map(x => x.trim()).filter(Boolean)) if (!names.has(n)) missing.push(`${n} in ${m[2]}`);
      }
    }
    expect(missing).toEqual([]);
  });

  test("imports only Jinja templates and macros that exist", () => {
    const missing = [];
    for (const { code } of blocks) {
      for (const m of code.matchAll(/\{% from "joinery\/([\w-]+)\.jinja" import (\w+) %\}/g)) {
        const file = new URL(`../packages/python/src/joinery/templates/joinery/${m[1]}.jinja`, import.meta.url);
        if (!existsSync(file) || !readFileSync(file, "utf8").includes(`macro ${m[2]}(`)) missing.push(`${m[1]}.jinja: ${m[2]}`);
      }
    }
    expect(missing).toEqual([]);
  });

  test("states the peer versions the packages declare", () => {
    const peer = pkg => JSON.parse(readFileSync(new URL(`../packages/${pkg}/package.json`, import.meta.url), "utf8")).peerDependencies;
    expect(start).toContain(`\`${peer("react").react}\``);
    expect(start).toContain(`\`${peer("vue").vue}\``);
    expect(start).toContain(`\`${peer("svelte").svelte}\``);
    const python = readFileSync(new URL("../packages/python/pyproject.toml", import.meta.url), "utf8");
    expect(python).toContain('requires-python = ">=3.10"');
    expect(start).toContain("Python 3.10 or newer");
  });
});
