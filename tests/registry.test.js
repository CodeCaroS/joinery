import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

test("registry check passes", () => {
  expect(() => execFileSync("node", ["scripts/check-registry.mjs"], { stdio: "pipe" })).not.toThrow();
});

// Typography: a component steps its hierarchy with weight, color and space before it reaches for another
// size, so no component uses more than three sizes of the scale.
test("every component uses at most three type sizes", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = "packages/core/css/components/";
  const over = readdirSync(dir).filter(f => f.endsWith(".css")).map(f => [f, new Set(readFileSync(dir + f, "utf8").match(/--jn-text-[a-z]+/g) ?? [])])
    .filter(([, sizes]) => sizes.size > 3).map(([f, sizes]) => `${f}: ${[...sizes].join(", ")}`);
  expect(over).toEqual([]);
});
