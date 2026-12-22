// Icons (#223): the stroke stays in px at every size. vector-effect is not inherited, so it has to reach the
// shapes inside the svg, not only the svg.
import { afterEach, expect, test } from "vitest";
import "@codecaros/joinery-core/joinery.css";

let box;
afterEach(() => box?.remove());

test.each([
  ["an icon", svg => svg.replace("<svg", '<svg class="jn-icon"')],
  ["a rail icon", svg => `<span class="jn-rail__icon">${svg}</span>`],
  ["a bar icon", svg => `<span class="jn-bar__icon">${svg}</span>`],
])("%s keeps its stroke in px", (_, wrap) => {
  box = document.createElement("div");
  box.innerHTML = wrap('<svg viewBox="0 0 24 24"><path d="M4 12h16"></path><g><circle cx="12" cy="12" r="4"></circle></g></svg>');
  document.body.append(box);
  for (const shape of box.querySelectorAll("path, circle")) expect(getComputedStyle(shape).vectorEffect).toBe("non-scaling-stroke");
});
