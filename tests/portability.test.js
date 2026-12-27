// Scripts and tests run on Windows too. A file URL's .pathname is "/C:/…" there, which path functions
// turn into "C:\C:\…" (#155): file paths come from fileURLToPath() instead.
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const files = dir => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })
  .filter(f => /\.(m?js)$/.test(f)).map(f => `${dir}${f}`);

test("no file paths from import.meta.url's .pathname", () => {
  const offenders = [...files("scripts/"), ...files("tests/"), "vitest.config.js"]
    .filter(f => /import\.meta\.url\)\.pathname/.test(readFileSync(new URL(`../${f}`, import.meta.url), "utf8")));
  expect(offenders).toEqual([]);
});

test("a script that asks whether it was started itself compares file URLs", () => {
  // `file://${path}` is no URL for C:\\… or a folder with a space: the script would do nothing and say nothing.
  const offenders = [...files("scripts/"), ...files("evals/")].filter(f => /`file:\/\/\$\{/.test(readFileSync(new URL(`../${f}`, import.meta.url), "utf8")));
  expect(offenders).toEqual([]);
});
