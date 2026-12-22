// #223: a pressed control looks different from the resting one, also with reduced motion, and a disabled one
// does not answer to hover. The mouse is held down with real input, so :hover and :active are the browser's.
import { afterEach, describe, expect, test } from "vitest";
import { commands } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";

const root = document.documentElement;
document.body.classList.add("jn-root");
afterEach(async () => {
  await commands.mouseUp();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
  delete root.dataset.theme;
  delete root.dataset.scheme;
  document.body.innerHTML = "";
});

const look = el => {
  const s = getComputedStyle(el);
  return [s.backgroundColor, s.color, s.borderColor, s.boxShadow, s.textDecorationThickness].join("|");
};
async function states(html) {
  await commands.emulateMedia({ reducedMotion: "reduce" });
  document.body.innerHTML = `<div style="padding:40px">${html}</div>`;
  const el = document.querySelector("[data-probe]");
  await commands.mouseMove(0, 0);
  const rest = look(el);
  const box = el.getBoundingClientRect();
  await commands.mouseMove(box.x + box.width / 2, box.y + box.height / 2);
  const hover = look(el);
  await commands.mouseDown();
  return { rest, hover, active: look(el) };
}

const PRESSABLE = {
  "primary button": `<button class="jn-button" data-probe>Save</button>`,
  "number step": `<button class="jn-number__step" data-probe>+</button>`,
  "chosen chip": `<button class="jn-chip" aria-pressed="true" data-probe>Open</button>`,
  "pressed toggle": `<button class="jn-toggle-group__item" aria-pressed="true" data-probe>Bold</button>`,
};
describe.each([["plain", "light"], ["contrast", "light"], ["contrast", "dark"]])("%s %s", (theme, scheme) => {
  test.each(Object.entries(PRESSABLE))("a held %s looks pressed", async (_, html) => {
    root.dataset.theme = theme;
    root.dataset.scheme = scheme;
    const { rest, active } = await states(html);
    expect(active).not.toBe(rest);
  });
  test("the primary button answers to hover", async () => {
    root.dataset.theme = theme;
    root.dataset.scheme = scheme;
    const { rest, hover } = await states(PRESSABLE["primary button"]);
    expect(hover).not.toBe(rest);
  });
});

test.each(["", " jn-button--secondary", " jn-button--quiet", " jn-button--danger"])("a disabled button%s does not change on hover or press", async variant => {
  const { rest, hover, active } = await states(`<button class="jn-button${variant}" aria-disabled="true" data-probe>Save</button>`);
  expect(hover).toBe(rest);
  expect(active).toBe(rest);
});

test("a disabled menu item gets no marker on hover, right to left", async () => {
  const { rest, hover } = await states(`<div dir="rtl"><button class="jn-menu__item" aria-disabled="true" data-probe>Delete</button></div>`);
  expect(hover).toBe(rest);
});

// Every kind of button and link in the registry's examples, held down. What changes may sit on the control, on
// a part of it or on a pseudo-element. What is already chosen or current keeps its look: a press there does nothing new.
const SETTLED = ".jn-segmented__option[aria-pressed=true], .jn-calendar__day[aria-pressed=true], [aria-current=page]";
const LOOK = ["backgroundColor", "color", "borderColor", "borderWidth", "boxShadow", "opacity", "textDecorationLine", "textDecorationThickness", "textDecorationColor", "outlineStyle", "outlineWidth", "scale"];
const fullLook = el => [el, ...el.querySelectorAll("*")].flatMap(e => [null, "::before", "::after"].map(pseudo => {
  const s = getComputedStyle(e, pseudo);
  return LOOK.map(p => s[p]).join("|");
})).join("\n");
const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const visible = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 0;

test.each(components.filter(c => /<(button|a)\b/.test(c.examples.map(e => e.html).join(""))).map(c => [c.name, c]))("%s: every button and link looks pressed while held", async (_, component) => {
  await commands.emulateMedia({ reducedMotion: "reduce" });
  const seen = new Set(), same = [];
  for (const { html } of component.examples) {
    document.body.innerHTML = `<div style="padding:40px">${html}</div>`;
    document.addEventListener("click", stop, true);
    for (const el of [...document.querySelectorAll("button, a[href]")]) {
      const kind = [el.className, el.getAttribute("aria-pressed"), el.getAttribute("aria-current"), el.getAttribute("aria-selected")].join(" ");
      if (seen.has(kind) || !visible(el) || el.disabled || el.ariaDisabled === "true" || el.ariaBusy === "true" || el.matches(SETTLED)) continue;
      el.scrollIntoView({ block: "center" });
      const box = el.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2;
      if (!el.contains(document.elementFromPoint(x, y))) continue;
      seen.add(kind);
      await commands.mouseMove(0, 0);
      const rest = fullLook(el);
      await commands.mouseMove(x, y);
      await commands.mouseDown();
      if (fullLook(el) === rest) same.push(kind);
      await commands.mouseMove(0, 0);
      await commands.mouseUp();
    }
    document.removeEventListener("click", stop, true);
  }
  expect(same).toEqual([]);
});
function stop(event) { event.preventDefault(); event.stopPropagation(); }
