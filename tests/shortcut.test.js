import { describe, expect, it } from "vitest";
import { formatShortcut, ariaKeyShortcuts, matchesShortcut, parseShortcut } from "../packages/core/behaviors/shortcut.js";

const key = (k, mods = {}, target = null) => ({ key: k, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, target, ...mods });
const field = { closest: sel => (sel.includes("input") ? {} : null) };

describe("shortcut", () => {
  it("formats Mod per platform", () => {
    expect(formatShortcut("Mod+K", { apple: true })).toBe("⌘K");
    expect(formatShortcut("Mod+K", { apple: false })).toBe("Ctrl+K");
    expect(formatShortcut("Mod+Shift+Enter", { apple: true })).toBe("⌘⇧↩\uFE0E");
    expect(formatShortcut("Mod+Shift+Enter", { apple: false })).toBe("Ctrl+Shift+Enter");
  });
  it("writes aria-keyshortcuts", () => {
    expect(ariaKeyShortcuts("Mod+k", { apple: true })).toBe("Meta+K");
    expect(ariaKeyShortcuts("Mod+k", { apple: false })).toBe("Control+K");
  });
  it("rejects shortcuts without a key or with unknown modifiers", () => {
    expect(() => parseShortcut("Mod+")).toThrow();
    expect(() => parseShortcut("Cmd+K")).toThrow();
  });
  it("matches the platform modifier only", () => {
    expect(matchesShortcut(key("k", { metaKey: true }), "Mod+K", { apple: true })).toBe(true);
    expect(matchesShortcut(key("k", { ctrlKey: true }), "Mod+K", { apple: true })).toBe(false);
    expect(matchesShortcut(key("k", { ctrlKey: true }), "Mod+K", { apple: false })).toBe(true);
    expect(matchesShortcut(key("k", { ctrlKey: true, altKey: true }), "Mod+K", { apple: false })).toBe(false);
  });
  it("lets Shift through for printable keys", () => {
    expect(matchesShortcut(key("?", { shiftKey: true }), "?")).toBe(true);
    expect(matchesShortcut(key("Enter", { shiftKey: true }), "Enter")).toBe(false);
  });
  it("never fires a single-character shortcut while typing", () => {
    expect(matchesShortcut(key("K", { shiftKey: true }, field), "Shift+K")).toBe(false);
    expect(matchesShortcut(key("?", { shiftKey: true }, field), "Shift+?")).toBe(false);
    expect(matchesShortcut(key("K", { shiftKey: true }), "Shift+K")).toBe(true);
    expect(matchesShortcut(key("j", {}, field), "J")).toBe(false);
    expect(matchesShortcut(key("j"), "J")).toBe(true);
    expect(matchesShortcut(key("k", { ctrlKey: true }, field), "Mod+K", { apple: false })).toBe(true);
  });
});
