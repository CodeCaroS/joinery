import { afterEach, describe, expect, it } from "vitest";
import { setTheme } from "../../packages/core/behaviors/theme.js";
import { changeView } from "../../packages/core/behaviors/view.js";

const root = document.documentElement;
afterEach(() => { delete root.dataset.theme; delete root.dataset.scheme; document.getElementById("probe")?.remove(); });

describe("setTheme (instant theme switch)", () => {
  it("changes colors in the same frame although the element has a transition", async () => {
    const probe = Object.assign(document.createElement("p"), { id: "probe", textContent: "x" });
    probe.style.cssText = "transition: color 5s linear; color: rgb(0, 0, 0)";
    document.body.append(probe);
    getComputedStyle(probe).color;
    const done = setTheme(root, { theme: "blue", scheme: "dark" });
    expect(document.adoptedStyleSheets.length).toBe(1);
    probe.style.color = "rgb(255, 0, 0)";
    expect(getComputedStyle(probe).color).toBe("rgb(255, 0, 0)");
    expect(root.dataset.theme).toBe("blue");
    expect(root.dataset.scheme).toBe("dark");
    await done;
    expect(document.adoptedStyleSheets.length).toBe(0);
    // no <style> element, which a strict CSP would block
    expect([...document.querySelectorAll("style")].some(s => s.textContent.includes("transition: none"))).toBe(false);
  });
  it("removes the attribute for the defaults", async () => {
    await setTheme(root, { theme: "blue", scheme: "light" });
    await setTheme(root, { theme: "plain", scheme: "system" });
    expect(root.dataset.theme).toBeUndefined();
    expect(root.dataset.scheme).toBeUndefined();
  });
});

describe("changeView (view transitions)", () => {
  it("runs the update and resolves", async () => {
    let ran = false;
    await changeView(() => { ran = true; }, { direction: "forward" });
    expect(ran).toBe(true);
  });
  it("handles a transition skipped by the next view change", async () => {
    const updates = [];
    const rejections = [];
    const recordRejection = (event) => rejections.push(event.reason);
    window.addEventListener("unhandledrejection", recordRejection);
    try {
      const first = changeView(() => { updates.push("first"); });
      const second = changeView(() => { updates.push("second"); });
      await Promise.all([first, second]);
      expect(updates).toEqual(["first", "second"]);
      expect(rejections).toEqual([]);
    } finally {
      window.removeEventListener("unhandledrejection", recordRejection);
    }
  });
  it("refuses an unknown direction", () => {
    expect(() => changeView(() => {}, { direction: "sideways" })).toThrow();
  });
});
