import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

test("registry check passes", () => {
  expect(() => execFileSync("node", ["scripts/check-registry.mjs"], { stdio: "pipe" })).not.toThrow();
});
