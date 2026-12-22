// Icons (#223): the stroke stays in px at every size. vector-effect is not inherited, so it has to reach the
// shapes inside the svg, not only the svg.
import { afterEach, expect, test } from "vitest";
import "@codecaros/joinery-core/joinery.css";
import { labelText } from "@codecaros/joinery-core/behaviors/label-text.js";
import { holdSpeech } from "@codecaros/joinery-core/behaviors/hold.js";
import { nameOf } from "@codecaros/joinery-core/behaviors/agent.js";

let box;
afterEach(() => box?.remove());

test.each([
  ["an icon", svg => svg.replace("<svg", '<svg class="jn-icon"')],
  ["a rail icon", svg => `<span class="jn-rail__icon">${svg.replace("<svg", '<svg class="jn-icon"')}</span>`],
  ["a bar icon", svg => `<span class="jn-bar__icon">${svg.replace("<svg", '<svg class="jn-icon"')}</span>`],
])("%s keeps its stroke in px", (_, wrap) => {
  box = document.createElement("div");
  box.innerHTML = wrap('<svg viewBox="0 0 24 24"><path d="M4 12h16"></path><g><circle cx="12" cy="12" r="4"></circle></g></svg>');
  document.body.append(box);
  for (const shape of box.querySelectorAll("path, circle")) expect(getComputedStyle(shape).vectorEffect).toBe("non-scaling-stroke");
});

// An app's own svg (#221) gets the size of its place and keeps its own drawing.
test.each(["jn-rail__icon", "jn-bar__icon", "jn-icon-slot jn-icon-slot--start"])("a filled svg of the app stays filled in .%s", place => {
  box = document.createElement("div");
  box.innerHTML = `<span class="${place}"><svg viewBox="0 0 512 512" fill="currentColor"><path d="M0 0h512v512z"></path></svg></span>`;
  document.body.append(box);
  const svg = box.querySelector("svg"), style = getComputedStyle(svg);
  expect(style.stroke).toBe("none");
  expect(style.fill).not.toBe("none");
  expect(svg.getBoundingClientRect().width).toBeCloseTo(parseFloat(style.fontSize) * 1.25, 0);
});

// Icon fonts and characters have a baseline, an svg has none: all three sit at the same height (#221).
test.each(["jn-segmented__option", "jn-tabs__tab", "jn-menu__label"])("a character or an icon font sits at the height of an svg in .%s", place => {
  box = document.createElement("div");
  box.className = "jn-root";
  const slot = icon => `<div><span class="${place}"><span class="jn-icon-slot jn-icon-slot--start" aria-hidden="true">${icon}</span>Label</span></div>`;
  box.innerHTML = slot('<svg class="jn-icon" viewBox="0 0 24 24"></svg>') + slot("★") + slot('<i style="display:inline-block;line-height:1">x</i>');
  document.body.append(box);
  const middles = [...box.children].map(row => {
    const range = document.createRange();
    range.selectNodeContents(row.querySelector(".jn-icon-slot"));
    const r = range.getBoundingClientRect(), line = row.getBoundingClientRect();
    return r.top + r.height / 2 - line.top;
  });
  for (const m of middles) expect(Math.abs(m - middles[0])).toBeLessThanOrEqual(1);
});

test("a decorative character does not count for first letters or what is announced", () => {
  box = document.createElement("div");
  box.innerHTML = '<button><span class="jn-button__label"><span class="jn-icon-slot" aria-hidden="true">★</span>Delete</span></button>';
  expect(labelText(box.querySelector("button"))).toBe("Delete");
  expect(holdSpeech(box, "asking")).toBe("Delete");
  expect(nameOf(box.querySelector("button"))).toBe("Delete");
});
