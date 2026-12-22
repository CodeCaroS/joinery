// #223: Safari on iOS shows :active only when a touch listener exists, and joinery turns off the tap flash.
// Every way of using joinery must load behaviors/press.js, and no bundler may drop it.
import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
afterEach(() => vi.unstubAllGlobals());

test("press.js adds a passive touchstart listener on the document", async () => {
  const addEventListener = vi.fn();
  vi.stubGlobal("document", { addEventListener });
  vi.resetModules();
  await import("../packages/core/behaviors/press.js");
  expect(addEventListener).toHaveBeenCalledWith("touchstart", expect.any(Function), { passive: true });
});

test.each(["react", "vue", "svelte"])("the %s package loads press.js and keeps it", pkg => {
  expect(read(`packages/${pkg}/src/index.js`)).toContain('import "@codecaros/joinery-core/behaviors/press.js"');
  const { sideEffects } = JSON.parse(read(`packages/${pkg}/package.json`));
  expect(sideEffects).toContain(pkg === "svelte" ? "./src/index.js" : "./dist/index.js");
});

test("enhance.js loads press.js and core keeps it", () => {
  expect(read("packages/core/behaviors/enhance.js")).toContain('import "./press.js"');
  expect(JSON.parse(read("packages/core/package.json")).sideEffects).toContain("./behaviors/press.js");
});
