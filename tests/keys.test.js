import { describe, expect, it } from "vitest";
import { isComposing } from "../packages/core/behaviors/keys.js";

describe("isComposing", () => {
  it("is true while an input method composes", () => {
    expect(isComposing({ key: "Enter", isComposing: true })).toBe(true);
    expect(isComposing({ key: "Enter", nativeEvent: { isComposing: true } })).toBe(true); // React
    expect(isComposing({ key: "Process", keyCode: 229 })).toBe(true); // older browsers
  });
  it("is false for an ordinary key", () => {
    expect(isComposing({ key: "Enter", isComposing: false, keyCode: 13 })).toBe(false);
    expect(isComposing({ key: "Enter", nativeEvent: {} })).toBe(false);
  });
});
