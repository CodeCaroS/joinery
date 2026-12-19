import { describe, expect, it } from "vitest";
import { filterCommands, moveActive } from "../packages/core/behaviors/commands.js";
import { formatBytes } from "../packages/core/behaviors/upload.js";

const commands = [
  { id: "queue", label: "Open queue" },
  { id: "found", label: "Show found text", keywords: ["results"] },
  { id: "theme", label: "Switch theme" },
  { id: "quit", label: "Quit" },
];
const ids = list => list.map(c => c.id);

describe("filterCommands", () => {
  it("puts recent commands first while the search is empty", () => {
    expect(ids(filterCommands(commands, "", ["theme", "found"]))).toEqual(["theme", "found", "queue", "quit"]);
  });
  it("ranks start, word start, substring, then letters in order", () => {
    expect(ids(filterCommands(commands, "qu"))).toEqual(["quit", "queue"]);
    expect(ids(filterCommands(commands, "the"))).toEqual(["theme"]);
    expect(ids(filterCommands(commands, "opq"))).toEqual(["queue"]);
    expect(ids(filterCommands(commands, "zzz"))).toEqual([]);
  });
  it("matches keywords, below label matches", () => {
    expect(ids(filterCommands(commands, "res"))).toEqual(["found"]);
  });
  it("wraps the active option", () => {
    expect(moveActive(0, -1, 3)).toBe(2);
    expect(moveActive(2, 1, 3)).toBe(0);
    expect(moveActive(0, 1, 0)).toBe(-1);
  });
});

describe("formatBytes", () => {
  it("uses decimal units", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(840000)).toBe("840 kB");
    expect(formatBytes(3_000_000_000)).toBe("3.0 GB");
    expect(formatBytes(-1)).toBe("");
  });
});
