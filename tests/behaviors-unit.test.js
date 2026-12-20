// Small pure helpers behind the 0.35.0 focus and announcement fixes.
import { describe, expect, test } from "vitest";
import { uploadSummary } from "@codecaros/joinery-core/behaviors/upload.js";
import { folded } from "@codecaros/joinery-core/behaviors/chips.js";
import { layoutTimeline } from "@codecaros/joinery-core/behaviors/timeline.js";

describe("uploadSummary", () => {
  test("says nothing without files", () => expect(uploadSummary([])).toBe(""));
  test("counts done and failed files", () => {
    const files = [{ state: "done" }, { state: "done" }, { state: "failed" }, { state: "uploading" }];
    expect(uploadSummary(files)).toBe("2 of 4 uploaded, 1 failed");
  });
  test("takes own texts", () => {
    expect(uploadSummary([{ state: "failed" }], { summary: "{done}/{total}", failedSummary: "{failed} broke" })).toBe("0/1, 1 broke");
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
