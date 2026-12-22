// Windows high contrast: with forced colors on, the browser drops author backgrounds. Every state that
// joinery shows with a fill must still be told apart (packages/core/css/forced-colors.css).
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { commands } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { CASES } from "./forced-colors-cases.js";
import { mountComponent } from "./mount.js";

let mounted;
const bg = el => getComputedStyle(el).backgroundColor;
const page = () => getComputedStyle(document.body).backgroundColor;
beforeAll(async () => {
  document.body.classList.add("jn-root");
  await commands.emulateMedia({ forcedColors: "active" });
});
afterAll(async () => { await commands.emulateMedia({ forcedColors: "none" }); });
afterEach(() => mounted?.destroy());

test("forced colors are on", () => {
  expect(matchMedia("(forced-colors: active)").matches).toBe(true);
});

const mount = (framework, key) => mountComponent(framework, ...CASES[key]);

for (const framework of ["react", "vue", "svelte", "jinja"]) {
  test(`the pressed option stays pressed (${framework})`, async () => {
    mounted = await mount(framework, "pressed");
    const [on, off] = mounted.target.querySelectorAll(".jn-segmented__option");
    expect(bg(on)).not.toBe(bg(off));
  });

  test(`an on switch looks different from an off one (${framework})`, async () => {
    mounted = await mount(framework, "switchOn");
    const onTrack = bg(mounted.target.querySelector(".jn-switch__track"));
    mounted.destroy();
    mounted = await mount(framework, "switchOff");
    expect(onTrack).not.toBe(bg(mounted.target.querySelector(".jn-switch__track")));
  });

  // #168: a disabled field reads as disabled: GrayText, not the same color as an enabled one.
  test(`a disabled field looks different from an enabled one (${framework})`, async () => {
    mounted = await mount(framework, "fieldOn");
    const on = getComputedStyle(mounted.target.querySelector(".jn-field__control")).color;
    mounted.destroy();
    mounted = await mount(framework, "fieldOff");
    expect(getComputedStyle(mounted.target.querySelector(".jn-field__control")).color).not.toBe(on);
  });

  test(`the progress fill shows against its track (${framework})`, async () => {
    mounted = await mount(framework, "progress");
    const track = mounted.target.querySelector(".jn-progress");
    expect(bg(track.querySelector(".jn-progress__fill"))).not.toBe(bg(track));
  });

  test(`the selected tab keeps its underline (${framework})`, async () => {
    mounted = await mount(framework, "tabs");
    const [on, off] = mounted.target.querySelectorAll(".jn-tabs__tab");
    expect(getComputedStyle(on).borderBottomStyle).toBe("solid");
    expect(getComputedStyle(off).borderBottomStyle).toBe("none");
  });

  test(`the marker stays marked (${framework})`, async () => {
    mounted = await mount(framework, "mark");
    expect(bg(mounted.target.querySelector(".jn-mark"))).not.toBe(page());
  });

  test(`the chosen day stays filled and today keeps its ring (${framework})`, async () => {
    mounted = await mount(framework, "calendar");
    const chosen = mounted.target.querySelector('[data-date="2026-03-12"]'), other = mounted.target.querySelector('[data-date="2026-03-11"]');
    expect(bg(chosen)).not.toBe(bg(other));
    expect(getComputedStyle(mounted.target.querySelector('[data-date="2026-03-13"]'), "::before").borderTopStyle).toBe("solid");
  });

  test(`the selected tree item keeps its bar, the others show none (${framework})`, async () => {
    mounted = await mount(framework, "tree");
    const edge = v => getComputedStyle(mounted.target.querySelector(`[data-value="${v}"] > .jn-tree__label`)).borderInlineStartColor;
    expect(edge("notes")).not.toBe(edge("inbox"));
    expect(edge("inbox")).toBe(page());
  });

  test(`chosen stars differ from empty ones by shape (${framework})`, async () => {
    mounted = await mount(framework, "rating");
    const star = n => getComputedStyle(mounted.target.querySelectorAll(".jn-rating__star")[n], "::before").content;
    expect(star(0)).not.toBe(star(2));
  });

  test(`a heatmap's levels stay apart (${framework})`, async () => {
    mounted = await mount(framework, "heatmap");
    const dot = date => mounted.target.querySelector(`[data-key="${date}"] .jn-heatmap__dot`);
    expect(bg(dot("2026-03-02"))).not.toBe(page());
    expect(getComputedStyle(dot("2026-03-03")).borderTopStyle).not.toBe("none");
  });

  test(`a badge's dot stays visible (${framework})`, async () => {
    mounted = await mount(framework, "badge");
    expect(bg(mounted.target.querySelector(".jn-badge"))).not.toBe(page());
  });

  test(`the active combobox option keeps an outline (${framework})`, async () => {
    mounted = await mount(framework, "combobox");
    const [active, other] = mounted.target.querySelectorAll(".jn-combobox__option");
    active.setAttribute("data-active", "");
    expect(getComputedStyle(active).outlineStyle).not.toBe("none");
    expect(getComputedStyle(other).outlineStyle).toBe("none");
  });

  test(`a range slider keeps its line and its chosen part (${framework})`, async () => {
    mounted = await mount(framework, "range");
    const track = mounted.target.querySelector(".jn-range__track");
    const line = getComputedStyle(track, "::before"), chosen = getComputedStyle(track, "::after");
    expect(line.backgroundColor).not.toBe(page());
    expect(chosen.backgroundColor).not.toBe(page());
    expect(chosen.height).not.toBe(line.height);
  });

  test(`a disabled menu item looks different from an enabled one (${framework})`, async () => {
    mounted = await mount(framework, "menu");
    const [on, off] = mounted.target.querySelectorAll('[role="menuitem"]');
    expect(getComputedStyle(off).color).not.toBe(getComputedStyle(on).color);
  });

  test(`a disabled month button looks different from an enabled one (${framework})`, async () => {
    mounted = await mount(framework, "monthEdge");
    const [back, ahead] = mounted.target.querySelectorAll(".jn-calendar__step");
    expect(getComputedStyle(back).color).not.toBe(getComputedStyle(ahead).color);
  });

  test(`the focus ring shows on a filled segment (${framework})`, async () => {
    mounted = await mount(framework, "pressed");
    const [on, off] = mounted.target.querySelectorAll(".jn-segmented__option");
    on.focus({ focusVisible: true });
    expect(getComputedStyle(on).outlineColor).not.toBe(bg(on));
    off.focus({ focusVisible: true });
    expect(getComputedStyle(off).outlineColor).not.toBe(bg(off));
  });

  test(`a floating surface keeps an edge (${framework})`, async () => {
    mounted = await mount(framework, "toast");
    expect(getComputedStyle(mounted.target.querySelector(".jn-toast__box")).borderTopStyle).toBe("solid");
  });
}
