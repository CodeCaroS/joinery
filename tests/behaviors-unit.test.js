// Small pure helpers behind the 0.35.0 focus and announcement fixes.
import { describe, expect, test } from "vitest";
import { uploadSummary } from "@codecaros/joinery-core/behaviors/upload.js";
import { folded } from "@codecaros/joinery-core/behaviors/chips.js";
import { layoutTimeline } from "@codecaros/joinery-core/behaviors/timeline.js";
import { nextTab } from "@codecaros/joinery-core/behaviors/tabs.js";
import { itemsInView, stepTo } from "@codecaros/joinery-core/behaviors/scroll-row.js";
import { initials, moreText } from "@codecaros/joinery-core/behaviors/avatar.js";

describe("uploadSummary", () => {
  test("says nothing without files", () => expect(uploadSummary([])).toBe(""));
  test("counts done and failed files", () => {
    const files = [{ state: "done" }, { state: "done" }, { state: "failed" }, { state: "uploading" }];
    expect(uploadSummary(files)).toBe("2 of 4 uploaded, 1 failed");
  });
  test("takes own texts", () => {
    expect(uploadSummary([{ state: "failed" }], { summary: "{done}/{total}", failedSummary: "{failed} broke" })).toBe("0/1, 1 broke");
  });
  test("names the failed files and why", () => {
    const files = [{ name: "a.jpg", state: "done" }, { name: "clip.mov", state: "failed", error: "File too large" }, { name: "b.png", state: "failed" }];
    expect(uploadSummary(files)).toBe("1 of 3 uploaded, 2 failed: clip.mov (File too large), b.png");
  });
});

describe("folded", () => {
  const options = ["a", "b", "c", "d"].map(value => ({ value }));
  test("hides options past the fold that aren't chosen", () => {
    expect(folded(options, ["d"], 2).hidden).toEqual([false, false, true, false]);
  });
  test("keeps the option just un-pressed in view", () => {
    expect(folded(options, [], 2, false, "c").hidden).toEqual([false, false, false, true]);
  });
});

describe("layoutTimeline rangeLabel", () => {
  const lanes = [{ id: "l", label: "Lane", events: [{ id: "e", label: "E", start: 0, end: 65 }] }];
  test("fills every placeholder and leaves $ patterns alone", () => {
    const [lane] = layoutTimeline({ duration: 120, lanes, rangeLabel: "$& {start}–{end} ({start})" }).lanes;
    expect(lane.events[0].label).toBe("$& 0:00–1:05 (0:00)");
  });
});

describe("tabs: nextTab", () => {
  test("arrows wrap, Home and End jump, other keys do not move", () => {
    expect(nextTab("ArrowRight", 2, 3)).toBe(0);
    expect(nextTab("ArrowLeft", 0, 3)).toBe(2);
    expect(nextTab("Home", 2, 3)).toBe(0);
    expect(nextTab("End", 0, 3)).toBe(2);
    expect(nextTab("ArrowDown", 0, 3)).toBe(-1);
    expect(nextTab("ArrowRight", 0, 0)).toBe(-1);
  });
  test("right-to-left swaps the arrows", () => {
    expect(nextTab("ArrowLeft", 0, 3, true)).toBe(1);
    expect(nextTab("ArrowRight", 0, 3, true)).toBe(2);
  });
});

describe("avatar", () => {
  test("initials: first letter of the first and the last word", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("grace brewster murray hopper")).toBe("GH");
    expect(initials("Grace")).toBe("G");
    expect(initials("  ")).toBe("");
    expect(initials(undefined)).toBe("");
  });
  test("moreText fills in the count", () => expect(moreText("{n} more", 3)).toBe("3 more"));
});

describe("rating", async () => {
  const { ratingSteps, ratingFilled, ratingText } = await import("@codecaros/joinery-core/behaviors/rating.js");
  test("steps run from 1 to max", () => expect(ratingSteps(3)).toEqual([1, 2, 3]));
  test("a shown value fills the nearest whole star, within the scale", () => {
    expect(ratingFilled(4.3)).toBe(4);
    expect(ratingFilled(4.5)).toBe(5);
    expect(ratingFilled(9)).toBe(5);
    expect(ratingFilled(undefined)).toBe(0);
  });
  test("the words keep the decimals", () => expect(ratingText(4.3, 5, "{value} von {max}")).toBe("4.3 von 5"));
});

describe("ratioClass", async () => {
  const { ratioClass } = await import("@codecaros/joinery-core/behaviors/ratio.js");
  test("a known ratio becomes its class", () => expect(ratioClass("4/3")).toBe("4-3"));
  test("an unknown ratio falls back", () => {
    expect(ratioClass("5/4")).toBe("16-9");
    expect(ratioClass("5/4", "1/1")).toBe("1-1");
  });
});

describe("tree: treeTabStop and initialExpanded", async () => {
  const { treeTabStop, initialExpanded } = await import("@codecaros/joinery-core/behaviors/tree.js");
  const items = [{ value: "a" }, { value: "b", expanded: true, children: [{ value: "c" }] }, { value: "d", children: [{ value: "e" }] }];
  test("items with expanded start open", () => expect([...initialExpanded(items)]).toEqual(["b"]));
  test("the focused item holds the Tab stop, else the selected one, else the first shown", () => {
    const open = initialExpanded(items);
    expect(treeTabStop(items, open, "c", "a")).toBe("c");
    expect(treeTabStop(items, open, undefined, "c")).toBe("c");
    expect(treeTabStop(items, open, undefined, "e")).toBe("a");
  });
});

describe("split: splitFromKey", async () => {
  const { splitFromKey } = await import("@codecaros/joinery-core/behaviors/split.js");
  test("arrows move by step within min and max", () => {
    expect(splitFromKey("ArrowRight", 50)).toBe(55);
    expect(splitFromKey("ArrowLeft", 22)).toBe(20);
    expect(splitFromKey("ArrowLeft", 50, { rtl: true })).toBe(55);
  });
  test("Enter goes to min, and from min back to where it was", () => {
    expect(splitFromKey("Enter", 60)).toBe(20);
    expect(splitFromKey("Enter", 20, { restore: 60 })).toBe(60);
  });
  test("other keys do nothing", () => expect(splitFromKey("a", 50)).toBe(null));
});

describe("composer", async () => {
  const { messageToSend, sendsOnKey } = await import("@codecaros/joinery-core/behaviors/composer.js");
  test("sends trimmed text, never an empty message", () => {
    expect(messageToSend("  hi  ")).toBe("hi");
    expect(messageToSend(" \n ")).toBe(null);
  });
  test("Enter sends; Shift+Enter and composing do not", () => {
    expect(sendsOnKey({ key: "Enter" })).toBe(true);
    expect(sendsOnKey({ key: "Enter", shiftKey: true })).toBe(false);
    expect(sendsOnKey({ key: "Enter", isComposing: true })).toBe(false);
  });
});

describe("shortcutKeys", async () => {
  const { shortcutKeys } = await import("@codecaros/joinery-core/behaviors/shortcut.js");
  test("one entry per key, with the platform's signs", () => {
    expect(shortcutKeys("Mod+Shift+K", { apple: true })).toEqual(["⌘", "⇧", "K"]);
    expect(shortcutKeys("Mod+Shift+K", { apple: false })).toEqual(["Ctrl", "Shift", "K"]);
  });
});

describe("ScrollRow", () => {
  const items = [0, 1, 2, 3].map(i => ({ start: i * 300, end: i * 300 + 288 }));
  const at = left => items.map(r => ({ start: r.start - left, end: r.end - left }));
  test("counts the items fully in view", () => expect(itemsInView(at(0), { start: 0, end: 600 })).toEqual({ from: 0, to: 1 }));
  test("counts the last one at the end", () => expect(itemsInView(at(588), { start: 0, end: 600 })).toEqual({ from: 2, to: 3 }));
  test("takes the one that shows most when none fits", () => expect(itemsInView(at(200), { start: 0, end: 250 })).toEqual({ from: 1, to: 1 }));
  test("moves by what is in view and stops at the ends", () => {
    expect(stepTo({ from: 0, to: 1 }, 1, 4)).toBe(2);
    expect(stepTo({ from: 2, to: 3 }, 1, 4)).toBe(3);
    expect(stepTo({ from: 2, to: 3 }, -1, 4)).toBe(0);
    expect(stepTo({ from: 1, to: 2 }, -1, 4)).toBe(0);
  });
});
