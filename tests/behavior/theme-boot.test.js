// behaviors/theme-boot.js, the blocking <head> script: applies a stored choice, ignores anything else.
import { afterEach, expect, test } from "vitest";
import source from "../../packages/core/behaviors/theme-boot.js?raw";

const root = document.documentElement;
const boot = stored => {
  if (stored !== undefined) localStorage.setItem("joinery-theme", stored);
  new Function(source)(); // like a classic script; document.currentScript is null, so the default key
  return { theme: root.dataset.theme, scheme: root.dataset.scheme };
};
afterEach(() => { localStorage.clear(); delete root.dataset.theme; delete root.dataset.scheme; });

test("applies a stored mode and theme", () => {
  expect(boot('{"theme":"blue","scheme":"dark"}')).toEqual({ theme: "blue", scheme: "dark" });
});
test("plain and system set nothing", () => {
  expect(boot('{"theme":"plain","scheme":"system"}')).toEqual({ theme: undefined, scheme: undefined });
});
test("nothing stored, broken JSON or a tampered value set nothing", () => {
  for (const stored of [undefined, "{", "null", '"dark"', '{"theme":"x\\" onload=1","scheme":"sepia"}', '{"theme":["blue"]}']) {
    expect(boot(stored), String(stored)).toEqual({ theme: undefined, scheme: undefined });
    localStorage.clear();
  }
});
