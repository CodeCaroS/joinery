// The step vocabulary for all feature files. Steps talk about what a user sees and does
// (roles and accessible names), never about framework internals, so one scenario fits React, Vue, Svelte and Jinja.
import { expect } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { mountComponent } from "./mount.js";

const wait = ms => new Promise(r => setTimeout(r, ms));
// Names match whole, so "Save" never passes for "Save draft". Playwright's name computation doesn't know
// CSS alternative text (content: "✓" / ""), which browsers and axe leave out of the name; it reads it
// as the text ✓" / ", so that prefix is allowed and nothing else.
const escapeRe = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wholeName = name => new RegExp(`^(?:\\S*" / " )?${escapeRe(name)}$`);
const byRole = (w, role, name) => page.elementLocator(w.mounted.target).getByRole(role, { name: wholeName(name) });
const el = (w, role, name) => byRole(w, role, name).element();
const pointer = (target, type) => target.dispatchEvent(new PointerEvent(type, { bubbles: type !== "pointerleave", pointerId: 1, isPrimary: true }));
const keyEvent = (target, type, key) => target.dispatchEvent(new KeyboardEvent(type, { key, code: key === " " ? "Space" : key, bubbles: true, cancelable: true }));
const KEYS = { Space: " ", Enter: "Enter", Escape: "Escape" };
const summary = (w, text) => [...w.mounted.target.querySelectorAll("summary")].find(s => s.textContent.trim() === text);
const files = names => names.split(", ").map(name => new File(["x"], name));
const reported = (w, type) => w.mounted.events.filter(e => e.type === type);

const field = (w, label) => [...w.mounted.target.querySelectorAll("label")].find(l => l.textContent.trim() === label)?.control;
export const steps = [
  // Given
  [/^the (\w+) with:$/, async (w, name, doc) => {
    w.mounted?.destroy(); // a scenario's own Given replaces the Background's component
    w.example = [name, JSON.parse(doc)];
    w.mounted = await mountComponent(w.framework, ...w.example);
  }],
  [/^the browser has stored "([\w-]+)" as (.+)$/, async (w, key, value) => { localStorage.setItem(key, value); }],
  // An opener outside the component, as in an app: the button that opened a dialog gets focus back.
  [/^the focus is on a button "(.+)" outside it$/, async (w, name) => {
    w.outside = Object.assign(document.createElement("button"), { type: "button", textContent: name });
    w.mounted.target.before(w.outside);
    w.outside.focus();
    w.cleanup = [...(w.cleanup ?? []), () => w.outside.remove()];
  }],
  // A form field elsewhere on the page, as the field an ErrorSummary link leads to.
  [/^the page has a text field "(.+)" with the id "(.+)" outside it$/, async (w, label, id) => {
    const field = document.createElement("p");
    field.append(Object.assign(document.createElement("label"), { htmlFor: id, textContent: label }), Object.assign(document.createElement("input"), { type: "text", id }));
    w.mounted.target.after(field);
    w.cleanup = [...(w.cleanup ?? []), () => field.remove()];
  }],
  // The clipboard, replaced for the scenario: headless browsers may refuse the real one.
  [/^the clipboard (works|is blocked)$/, async (w, state) => {
    const writeText = async text => { if (state !== "works") throw new DOMException("Denied", "NotAllowedError"); w.clipboard = text; };
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    w.cleanup = [...(w.cleanup ?? []), () => delete navigator.clipboard];
  }],
  // The initials are visible: no picture covers them (none given, or it failed and was removed or hidden).
  [/^the avatar shows the initials "(.+)"$/, async (w, text) => {
    const avatar = w.mounted.target.querySelector(".jn-avatar");
    expect(avatar.querySelector(".jn-avatar__initials").textContent).toBe(text);
    await expect.poll(() => [...avatar.querySelectorAll(".jn-avatar__img")].filter(i => !i.hidden).length).toBe(0);
  }],
  [/^the page runs right to left$/, async w => {
    document.documentElement.dir = "rtl";
    w.cleanup = [...(w.cleanup ?? []), () => document.documentElement.removeAttribute("dir")];
  }],
  [/^the window is (\d+) px wide$/, async (w, px) => { await page.viewport(Number(px), 896); w.resized = true; }],
  [/^the app sets "(\w+)" to (.+)$/, async (w, key, json) => { await w.mounted.set(key, JSON.parse(json)); }],
  // The app answers by showing no filters: a framework re-renders with items [], a server page comes
  // back without the component.
  [/^the app removes every filter$/, async w => {
    if (w.framework === "jinja") w.mounted.target.replaceChildren(); else await w.mounted.set("items", []);
  }],
  // Where both thumbs meet at the end of the track, the one a pointer hits there.
  [/^a press at the end of the track reaches the slider "(.+)"$/, async (w, name) => {
    const track = w.mounted.target.querySelector(".jn-range__track").getBoundingClientRect();
    await expect.poll(() => document.elementFromPoint(track.right - 4, track.top + track.height / 2)).toBe(el(w, "slider", name));
  }],
  [/^the heading "(.+)" outside it is focused$/, async (w, text) => {
    await expect.poll(() => document.activeElement?.tagName === "H2" && document.activeElement.textContent === text).toBe(true);
  }],
  // The last batch came: a framework re-renders with every item shown, a server page swaps the button
  // out and writes the new status.
  [/^the app shows the last batch$/, async w => {
    if (w.framework !== "jinja") { await w.mounted.set("shown", w.mounted.get("total") ?? w.example[1].props.total); return; }
    // A server page swaps the whole part (htmx outerHTML), as the Jinja docs suggest.
    w.mounted.target.querySelector(".jn-more").outerHTML =
      `<div class="jn-more"><p class="jn-more__status" role="status">All ${w.example[1].props.total} shown</p></div>`;
  }],
  [/^the status "(.+)" is focused$/, async (w, text) => {
    await expect.poll(() => document.activeElement?.getAttribute("role") === "status" && document.activeElement.textContent === text).toBe(true);
  }],
  // Something outside the component that can take focus, such as the heading of the results.
  [/^there is a heading "(.+)" with the id "(.+)" outside it$/, async (w, text, id) => {
    const heading = Object.assign(document.createElement("h2"), { id, tabIndex: -1, textContent: text });
    w.mounted.target.before(heading);
    w.cleanup = [...(w.cleanup ?? []), () => heading.remove()];
  }],

  // When (specific steps first: the first matching definition wins)
  [/^I click the button "(.+)" outside it$/, async (w, name) => { await userEvent.click(w.outside); }],
  // A real click on the page beside the drawer (on its backdrop), near the window's end edge.
  [/^I click beside the drawer$/, async w => {
    const box = w.mounted.target.querySelector(".jn-drawer").getBoundingClientRect();
    await commands.clickAt(Math.round((box.right + innerWidth) / 2), Math.round(innerHeight / 2));
  }],
  [/^I choose "(.+)" in the combobox "(.+)"$/, async (w, option, name) => {
    await userEvent.selectOptions(el(w, "combobox", name), option);
  }],
  [/^I hover the toast$/, async w => { await page.elementLocator(w.mounted.target.querySelector(".jn-toast__box")).hover({ force: true }); }],
  [/^I click the summary "(.+)"$/, async (w, text) => { await userEvent.click(summary(w, text)); }],
  [/^I click the label "(.+)"$/, async (w, text) => {
    await userEvent.click([...w.mounted.target.querySelectorAll("label")].find(l => l.textContent.trim() === text));
  }],
  [/^I right-click the text "(.+)"$/, async (w, text) => {
    const target = [...w.mounted.target.querySelectorAll("*")].find(e => e.children.length === 0 && e.textContent.trim() === text)
      ?? w.mounted.target.querySelector(".jn-menu__area");
    await userEvent.click(target, { button: "right" });
  }],
  [/^I focus the summary "(.+)"$/, async (w, text) => { summary(w, text).focus(); }],
  [/^I click the (\w+) "(.+)"$/, async (w, role, name) => { await byRole(w, role, name).click({ force: true }); }],
  [/^I double-click the (\w+) "(.+)"$/, async (w, role, name) => { await byRole(w, role, name).dblClick({ force: true }); }],
  [/^I press the pointer on the (\w+) "(.+)"$/, async (w, role, name) => { w.held = el(w, role, name); pointer(w.held, "pointerdown"); }],
  [/^I hold the (\w+) "(.+)" with a finger for (\d+) ms$/, async (w, role, name, ms) => {
    const t = el(w, role, name), r = t.getBoundingClientRect();
    const touch = type => t.dispatchEvent(new PointerEvent(type, { bubbles: type !== "pointerleave", pointerId: 2, isPrimary: true, pointerType: "touch", clientX: r.x + 5, clientY: r.y + 5 }));
    touch("pointerdown"); await wait(Number(ms)); touch("pointerup"); touch("pointerleave");
    t.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  }],
  // A finger that slides off: touch stays with the element it started on, so only pointermove says it left.
  [/^the finger slides off the (\w+) "(.+)"$/, async (w, role, name) => {
    const t = el(w, role, name), r = t.getBoundingClientRect();
    t.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 2, isPrimary: true, pointerType: "touch", clientX: r.right + 40, clientY: r.y + 5 }));
  }],
  [/^I release the pointer$/, async w => { pointer(w.held, "pointerup"); }],
  [/^the pointer leaves the (\w+) "(.+)"$/, async (w, role, name) => {
    // What the browser sends when the pointer leaves: pointerout (bubbles, React listens to it), then pointerleave.
    const t = el(w, role, name); pointer(t, "pointerout"); pointer(t, "pointerleave");
  }],
  [/^I hold the (\w+) "(.+)" for (\d+) ms$/, async (w, role, name, ms) => {
    const t = el(w, role, name);
    pointer(t, "pointerdown"); await wait(Number(ms)); pointer(t, "pointerup");
  }],
  [/^I focus the (\w+) "(.+)"$/, async (w, role, name) => { el(w, role, name).focus(); }],
  [/^I hold the key (\w+) for (\d+) ms$/, async (w, key, ms) => {
    const t = document.activeElement, k = KEYS[key];
    keyEvent(t, "keydown", k);
    for (let left = Number(ms); left > 0; left -= 50) { await wait(Math.min(50, left)); keyEvent(t, "keydown", k); t.dispatchEvent(new KeyboardEvent("keydown", { key: k, repeat: true, bubbles: true })); }
    keyEvent(t, "keyup", k);
  }],
  [/^I choose the files "(.+)" in "(.+)"$/, async (w, names, label) => {
    await userEvent.upload(page.elementLocator(w.mounted.target).getByLabelText(label), files(names));
  }],
  [/^I drop the files "(.+)" on "(.+)"$/, async (w, names, text) => {
    const zone = [...w.mounted.target.querySelectorAll("label")].find(l => l.textContent.trim().startsWith(text));
    const data = new DataTransfer();
    for (const f of files(names)) data.items.add(f);
    for (const type of ["dragenter", "dragover", "drop"]) zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }));
  }],
  [/^I drag the sheet down (\d+) px slowly$/, async (w, px) => {
    // Twelve even moves, 40 ms apart, like a finger pulling the bar.
    const bar = w.mounted.target.querySelector(".jn-sheet__bar");
    const at = (type, y) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, clientY: y }));
    at("pointerdown", 100);
    const total = Number(px), step = Math.max(1, Math.ceil(total / 12));
    for (let y = 0; y < total; y = Math.min(total, y + step)) { await wait(40); at("pointermove", 100 + Math.min(total, y + step)); }
    await wait(40);
    at("pointerup", 100 + total);
  }],
  [/^I hover the (\w+) "(.+)"$/, async (w, role, name) => { await byRole(w, role, name).hover({ force: true }); }],
  [/^the pointer is away from the toast$/, async w => {
    // A toast that appears under a resting pointer counts as hovered; move the pointer off it.
    await userEvent.unhover(w.mounted.target.querySelector(".jn-toast__box"));
  }],
  [/^I hover the tooltip$/, async w => { await page.elementLocator(w.mounted.target.querySelector(".jn-tooltip__bubble")).hover(); }],
  [/^I stop hovering$/, async w => { await userEvent.unhover(w.mounted.target.querySelector(".jn-tooltip")); }],
  // An input method editor (Pinyin, kana) confirms a candidate with a key while composing: the key event carries isComposing.
  [/^I press (\w+) while an input method is composing$/, async (w, key) => {
    const target = document.activeElement;
    target.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "" }));
    target.dispatchEvent(new KeyboardEvent("keydown", { key, code: key, isComposing: true, bubbles: true, cancelable: true }));
    target.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "" }));
  }],
  [/^I press Alt\+(\w+)$/, async (w, key) => { await userEvent.keyboard(`{Alt>}{${key}}{/Alt}`); }],
  [/^I press Shift\+(\w+)$/, async (w, key) => { await userEvent.keyboard(`{Shift>}{${key}}{/Shift}`); }],
  [/^I press Control\+(\w+)$/, async (w, key) => { await userEvent.keyboard(`{Control>}{${key}}{/Control}`); }],
  [/^"(.+)" is announced$/, async (w, text) => { await expect.poll(() => document.querySelector("[data-announcer]")?.textContent).toBe(text); }],
  [/^I press the undo shortcut$/, async () => { await userEvent.keyboard(isApple() ? "{Meta>}z{/Meta}" : "{Control>}z{/Control}"); }],
  [/^I press (\w+)$/, async (w, key) => { await userEvent.keyboard(`{${key}}`); }],
  [/^I press and keep holding (\w+)$/, async (w, key) => { w.key = KEYS[key]; w.keyTarget = document.activeElement; keyEvent(w.keyTarget, "keydown", w.key); }],
  [/^I let go of (\w+)$/, async (w, key) => { keyEvent(w.keyTarget, "keyup", KEYS[key]); }],
  // As a pointer drag ends: the input gets the new value and fires input, like the browser does.
  // Pointer events on the separator of SplitPanels: press, move to a share of the container's width, release.
  [/^the textbox "(.+)" is empty$/, async (w, name) => { expect(el(w, "textbox", name).value).toBe(""); }],
  [/^I drag the separator "(.+)" to (\d+) percent$/, async (w, name, pct) => {
    const sep = el(w, "separator", name), box = sep.parentElement.getBoundingClientRect(), r = sep.getBoundingClientRect();
    const at = (type, x) => sep.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: r.top + r.height / 2 }));
    const rtl = getComputedStyle(sep.parentElement).direction === "rtl";
    // Taken in its middle, the line's edge ends up at the share.
    const to = box.left + box.width * (rtl ? 100 - Number(pct) : Number(pct)) / 100 + (rtl ? -r.width : r.width) / 2;
    at("pointerdown", r.left + r.width / 2);
    at("pointermove", to);
    at("pointerup", to);
  }],
  [/^I tap the arrow (before|after) the line of the separator "(.+)"$/, async (w, side, name) => {
    await userEvent.click(el(w, "separator", name).querySelector(`.jn-split__step[data-step="${side === "after" ? 1 : -1}"]`));
  }],
  // An unsteady press: down on the arrow or the line, a few px of movement, up.
  [/^I press the (arrow after the line|line) of the separator "(.+)" and move (\d+) px (sideways|down)$/, async (w, part, name, px, way) => {
    const sep = el(w, "separator", name), on = part === "line" ? sep : sep.querySelector('.jn-split__step[data-step="1"]'), r = on.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2, dx = way === "sideways" ? Number(px) : 0, dy = way === "down" ? Number(px) : 0;
    const at = (type, ax, ay) => on.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, button: 0, clientX: ax, clientY: ay }));
    at("pointerdown", x, y); at("pointermove", x + dx, y + dy); at("pointerup", x + dx, y + dy);
  }],
  // A real click on the track beside the thumbs, where the thumb's center would be at that share of the range.
  [/^I tap the slider track at (\d+) percent$/, async (w, pct) => {
    const track = w.mounted.target.querySelector(".jn-range__track"), box = track.getBoundingClientRect();
    const share = getComputedStyle(track).direction === "rtl" ? 1 - Number(pct) / 100 : Number(pct) / 100;
    await page.elementLocator(track).click({ position: { x: box.height / 2 + share * (box.width - box.height), y: box.height / 2 } });
  }],
  [/^I drag the slider "(.+)" to (\d+)$/, async (w, name, n) => {
    const input = el(w, "slider", name);
    // The prototype's setter, as the browser itself sets it, so React's value tracker sees a change.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, n);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }],
  // A password input has no role to be found by, so its label finds it.
  [/^I type "(.*)" into the field "(.+)"$/, async (w, text, label) => { await userEvent.fill(field(w, label), text); }],
  [/^I turn the wheel over the (\w+) "(.+)"$/, async (w, role, name) => { await userEvent.wheel(el(w, role, name), { delta: { y: -100 }, times: 3 }); await wait(50); }],
  [/^I type "(.*)" into the (\w+) "(.+)"$/, async (w, text, role, name) => { await byRole(w, role, name).fill(text); }],
  [/^focus moves away$/, async w => { document.activeElement?.blur(); }],
  // A new visit: the component and the page's theme attributes are gone, storage stays.
  [/^the page is loaded again$/, async w => {
    w.mounted.destroy();
    for (const key of ["theme", "scheme"]) delete document.documentElement.dataset[key];
    w.mounted = await mountComponent(w.framework, ...w.example);
  }],
  // Tabs forward like a keyboard user until the control has focus (at most 20 stops).
  [/^I press Tab until the (\w+) "(.+)" is focused$/, async (w, role, name) => {
    const target = el(w, role, name);
    for (let i = 0; i < 20 && document.activeElement !== target; i++) await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(target);
  }],
  [/^I press Tab (\d+) times$/, async (w, n) => { for (let i = 0; i < Number(n); i++) await userEvent.keyboard("{Tab}"); }],
  [/^I wait (\d+) ms$/, async (w, ms) => { await wait(Number(ms)); }],

  // Then
  [/^"(\w+)" is reported (\d+) times?$/, async (w, type, n) => {
    // Polled: a dialog's close event comes a task after close().
    await expect.poll(() => reported(w, type).length).toBe(Number(n));
  }],
  // Found by its exact name, so the icon adds nothing to it.
  [/^the (\w+) "(.+)" shows an icon (before|after|above) its label$/, async (w, role, name, side) => {
    const control = role === "summary" ? summary(w, name) : el(w, role, name);
    const slot = control.querySelector({ before: ".jn-icon-slot--start", after: ".jn-icon-slot--end", above: ".jn-rail__icon, .jn-bar__icon" }[side]);
    expect(slot.getAttribute("aria-hidden")).toBe("true");
    const icon = slot.querySelector("svg.jn-icon").getBoundingClientRect();
    expect(icon.width).toBeGreaterThan(12);
    const text = document.createRange();
    const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
    let node; while ((node = walker.nextNode()) && (!name.startsWith(node.data.trim()) || !node.data.trim()));
    text.selectNodeContents(node);
    const box = text.getBoundingClientRect();
    const gap = { before: box.left - icon.right, after: icon.left - box.right, above: box.top - icon.bottom }[side];
    expect(gap).toBeGreaterThanOrEqual(2);
    expect(gap).toBeLessThanOrEqual(12);
  }],
  [/^"(\w+)" is not reported$/, async (w, type) => { expect(reported(w, type)).toHaveLength(0); }],
  [/^"(\w+)" is reported with (true|false|\d+)$/, async (w, type, json) => { expect(reported(w, type).at(-1)?.value).toBe(JSON.parse(json)); }],
  [/^"(\w+)" is reported with (\[.*\])$/, async (w, type, json) => { expect(reported(w, type).at(-1)?.value).toEqual(JSON.parse(json)); }],
  [/^"(\w+)" is reported with (\{.*\})$/, async (w, type, json) => { expect(reported(w, type).at(-1)?.value).toEqual(JSON.parse(json)); }],
  [/^"([\w-]+)" is stored as (\{.*\})$/, async (w, key, json) => { expect(JSON.parse(localStorage.getItem(key))).toEqual(JSON.parse(json)); }],
  [/^the page has "([\w-]+)" set to "(.*)"$/, async (w, attr, value) => {
    await expect.poll(() => document.documentElement.getAttribute(attr)).toBe(value);
  }],
  [/^the page has no "([\w-]+)"$/, async (w, attr) => {
    await expect.poll(() => document.documentElement.hasAttribute(attr)).toBe(false);
  }],
  [/^"(\w+)" is reported with "(.*)"$/, async (w, type, value) => { expect(reported(w, type).at(-1)?.value).toBe(value); }],
  [/^the (\w+) "(.+)" has "([\w-]+)" set to "(.*)"$/, async (w, role, name, attr, value) => {
    await expect.poll(() => el(w, role, name).getAttribute(attr)).toBe(value);
  }],
  [/^the (\w+) "(.+)" has no "([\w-]+)"$/, async (w, role, name, attr) => {
    await expect.poll(() => el(w, role, name).hasAttribute(attr)).toBe(false);
  }],
  [/^the file input "(.+)" is focused$/, async (w, label) => {
    await expect.element(page.elementLocator(w.mounted.target).getByLabelText(label)).toHaveFocus();
  }],
  [/^the option "(.+)" is active$/, async (w, name) => {
    await expect.poll(() => el(w, "option", name).getAttribute("aria-selected")).toBe("true");
    expect(w.mounted.target.querySelector("[role=combobox]").getAttribute("aria-activedescendant")).toBe(el(w, "option", name).id);
  }],
  [/^there are (\d+) options$/, async (w, n) => {
    await expect.poll(() => w.mounted.target.querySelectorAll("[role=option]:not([hidden])").length).toBe(Number(n));
  }],
  [/^the text field "(.+)" outside it is focused$/, async (w, label) => {
    await expect.element(page.getByRole("textbox", { name: label, exact: true })).toHaveFocus();
  }],
  // A day in a grid (Calendar): the selection sits on its grid cell, as in the APG date picker.
  // The grid cell carries the selection, the focused button says it too (aria-pressed), so a screen reader hears it.
  [/^the day "(.+)" is selected$/, async (w, name) => { await expect.poll(() => { const b = el(w, "button", name); return `${b.closest("td")?.getAttribute("aria-selected")} ${b.getAttribute("aria-pressed")}`; }).toBe("true true"); }],
  [/^the day "(.+)" is not selected$/, async (w, name) => { await expect.poll(() => { const b = el(w, "button", name); return `${b.closest("td")?.getAttribute("aria-selected") ?? null} ${b.getAttribute("aria-pressed")}`; }).toBe("null null"); }],
  [/^the (\w+) "(.+)" is focused$/, async (w, role, name) => { await expect.element(byRole(w, role, name)).toHaveFocus(); }],
  // A tab's panel is in the DOM but hidden, so a framework did not unmount it.
  [/^the page keeps the panel of "(.+)", hidden$/, async (w, name) => {
    const panel = document.getElementById(el(w, "tab", name).getAttribute("aria-controls"));
    expect(panel).not.toBe(null);
    expect(panel.hidden).toBe(true);
  }],
  [/^the (\w+) "(.+)" is not focused$/, async (w, role, name) => { await expect.element(byRole(w, role, name)).not.toHaveFocus(); }],
  [/^the (\w+) "(.+)" can be reached with Tab$/, async (w, role, name) => { expect(el(w, role, name).tabIndex).toBeGreaterThanOrEqual(0); }],
  [/^the (\w+) "(.+)" is at least (\d+) px high$/, async (w, role, name, px) => {
    expect(el(w, role, name).getBoundingClientRect().height).toBeGreaterThanOrEqual(Number(px));
  }],
  [/^the live region is in place and silent$/, async w => {
    const region = w.mounted.target.querySelector("[role=status]");
    expect(region).not.toBe(null);
    expect(region.textContent.trim()).toBe("");
  }],
  [/^the skeleton is hidden from screen readers$/, async w => {
    expect(w.mounted.target.querySelector(".jn-skeleton").getAttribute("aria-hidden")).toBe("true");
  }],
  [/^the skeleton has (\d+) lines( and an image block)?$/, async (w, n, media) => {
    const s = w.mounted.target.querySelector(".jn-skeleton");
    expect(s.querySelectorAll(".jn-skeleton__line")).toHaveLength(Number(n));
    expect(s.querySelectorAll(".jn-skeleton__media")).toHaveLength(media ? 1 : 0);
  }],
  [/^the (checkbox|radio) "(.+)" is (not )?checked$/, async (w, role, name, not) => {
    await expect.poll(() => el(w, role, name).checked).toBe(!not);
  }],
  [/^the (\w+) "(.+)" is at most (\d+) px wide$/, async (w, role, name, px) => {
    expect(el(w, role, name).getBoundingClientRect().width).toBeLessThanOrEqual(Number(px));
  }],
  [/^the (\w+) "(.+)" fits in the window$/, async (w, role, name) => {
    const box = el(w, role, name).getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
  }],
  [/^the (\w+) "(.+)" is as wide as the (\w+) "(.+)"$/, async (w, r1, n1, r2, n2) => {
    expect(Math.round(el(w, r1, n1).getBoundingClientRect().width)).toBe(Math.round(el(w, r2, n2).getBoundingClientRect().width));
  }],
  [/^the (\w+) "(.+)" keeps its width$/, async (w, role, name) => {
    expect(Math.round(el(w, role, name).getBoundingClientRect().width)).toBe(w.width);
  }],
  [/^I note the width of the (\w+) "(.+)"$/, async (w, role, name) => { w.width = Math.round(el(w, role, name).getBoundingClientRect().width); }],
  [/^there is an? (\w+) named "(.+)"$/, async (w, role, name) => { await expect.element(byRole(w, role, name)).toBeInTheDocument(); }],
  // PasswordField: the input behind the label shows the text (type=text) or dots (type=password).
  [/^the field "(.+)" (shows|hides) what is typed$/, async (w, label, how) => {
    const input = () => document.getElementById(w.mounted.target.querySelector(`label`)?.htmlFor);
    await expect.poll(() => input()?.type).toBe(how === "shows" ? "text" : "password");
  }],
  [/^the field "(.+)" holds "(.*)"$/, async (w, label, text) => { await expect.poll(() => field(w, label).value).toBe(text); }],
  [/^the form holds "(.*)"$/, async (w, text) => { await expect.poll(() => new URLSearchParams(new FormData(w.mounted.target.closest("form"))).toString()).toBe(text); }],
  [/^the table "(.+)" lists "(.+)"$/, async (w, name, list) => {
    await expect.poll(() => [...el(w, "table", name).tBodies[0].rows].map(r => r.cells[0].textContent.trim()).join(", ")).toBe(list);
  }],
  // Puts the component into a form that counts how often it is sent (#82, double submit).
  [/^the component sits in a form$/, async w => {
    const form = document.createElement("form");
    w.submits = 0;
    form.addEventListener("submit", event => { event.preventDefault(); w.submits++; });
    w.mounted.target.before(form);
    form.append(w.mounted.target);
    w.cleanup = [...(w.cleanup ?? []), () => form.remove()];
  }],
  [/^the form around it is reset$/, async w => { w.mounted.target.closest("form").reset(); await wait(20); }],
  [/^the form is sent (\d+) times?$/, async (w, n) => { await new Promise(r => setTimeout(r, 0)); expect(w.submits).toBe(Number(n)); }],
  // Puts the component into a form and sends it; the page does not navigate.
  [/^the form around it is sent$/, async w => {
    const form = document.createElement("form");
    form.addEventListener("submit", event => event.preventDefault());
    w.mounted.target.before(form);
    form.append(w.mounted.target);
    form.requestSubmit();
    w.cleanup = [...(w.cleanup ?? []), () => form.remove()];
    await new Promise(r => setTimeout(r, 0));
  }],
  // ToastStack: a toast is shown, waiting (in the list but hidden) or gone.
  [/^the toast "(.+)" is (shown|waiting|gone)$/, async (w, text, how) => {
    const find = () => [...w.mounted.target.querySelectorAll(".jn-toast__box")].find(b => (b.querySelector(".jn-toast__message") ?? b).textContent.trim() === text);
    await expect.poll(() => { const b = find(); return !b ? "gone" : b.hidden ? "waiting" : "shown"; }).toBe(how);
  }],
  [/^the text "(.+)" is not shown$/, async (w, text) => { expect(w.mounted.target.textContent).not.toContain(text); }],
  // ScrollRow: the count, once the row has come to rest.
  [/^the count reads "(.+)"$/, async (w, text) => { await expect.poll(() => w.mounted.target.querySelector(".jn-scroll-row__count").textContent, { timeout: 5000 }).toBe(text); }],
  [/^the (\w+) "(.+)" scrolls sideways$/, async (w, role, name) => { const r = el(w, role, name); expect(r.scrollWidth).toBeGreaterThan(r.clientWidth + 1); }],
  [/^the text "(.+)" is shown$/, async (w, text) => { expect(w.mounted.target.textContent).toContain(text); }],
  [/^the label "(.+)" is (not )?crossed out$/, async (w, text, not) => {
    const label = [...w.mounted.target.querySelectorAll("label")].find(l => l.textContent.trim() === text);
    expect(getComputedStyle(label).textDecorationLine).toBe(not ? "none" : "line-through");
  }],
  [/^the text "(.+)" is marked$/, async (w, text) => {
    expect([...w.mounted.target.querySelectorAll("mark")].map(m => m.textContent.trim())).toContain(text);
  }],
  [/^the text reads "(.+)"$/, async (w, text) => {
    const words = [...w.mounted.target.querySelectorAll("p, span, a, button, summary, label")]
      .filter(e => !e.children.length).map(e => e.textContent.trim()).filter(Boolean).join(" ");
    expect(words).toBe(text);
  }],
  [/^the app's "(\w+)" is (.+)$/, async (w, key, json) => { await expect.poll(() => w.mounted.get(key)).toBe(JSON.parse(json)); }],
  [/^the (\w+) "(.+)" is described by the tooltip "(.+)"$/, async (w, role, name, text) => {
    // The bubble is visibility: hidden until shown, so it is referenced, not computed: browsers include a hidden
    // element named in aria-describedby, the test library's accessible-description check does not.
    const ids = el(w, role, name).getAttribute("aria-describedby").split(" ");
    const tip = ids.map(id => document.getElementById(id)).find(e => e?.role === "tooltip");
    expect(tip?.textContent.replace(tip.querySelector("kbd")?.textContent ?? "", "")).toBe(text);
  }],
  [/^the tooltip is (shown|hidden)$/, async (w, state) => {
    await expect.poll(() => w.mounted.target.querySelector(".jn-tooltip").hasAttribute("data-open")).toBe(state === "shown");
  }],
  // "No X named …" is strict the other way: no name may even contain the text.
  [/^there is no (\w+) named "(.+)"$/, async (w, role, name) => {
    await expect.element(page.elementLocator(w.mounted.target).getByRole(role, { name, exact: false })).not.toBeInTheDocument();
  }],
  [/^the (\w+) "(.+)" is described by "(.+)"$/, async (w, role, name, text) => {
    await expect.element(byRole(w, role, name)).toHaveAccessibleDescription(text);
  }],
  [/^the dialog is (open|closed)$/, async (w, state) => {
    await expect.poll(() => w.mounted.target.querySelector("dialog").open).toBe(state === "open");
  }],
  [/^the (?:sheet|drawer) has slid in$/, async w => {
    const sheet = w.mounted.target.querySelector("dialog");
    await expect.poll(() => sheet.open).toBe(true);
    await Promise.all(sheet.getAnimations().map(a => a.finished));
  }],
  [/^the focus is inside the dialog$/, async w => {
    await expect.poll(() => !!document.activeElement?.closest("dialog[open]") && w.mounted.target.contains(document.activeElement)).toBe(true);
  }],
  [/^the button "(.+)" outside it is focused again$/, async (w, name) => {
    await expect.poll(() => document.activeElement === w.outside && w.outside.textContent === name).toBe(true);
  }],
  [/^the popover is (open|closed)$/, async (w, state) => {
    await expect.poll(() => w.mounted.target.querySelector("[popover]").matches(":popover-open")).toBe(state === "open");
  }],
  [/^the popover is not modal$/, async w => {
    expect(w.mounted.target.querySelector("[popover]").matches(":modal")).toBe(false);
    expect(document.querySelector(":modal")).toBe(null);
  }],
  [/^the badge shows "(.+)" and reads "(.+)"$/, async (w, shown, spoken) => {
    const badge = w.mounted.target.querySelector(".jn-badge");
    expect(badge.querySelector("[aria-hidden=true]").textContent).toBe(shown);
    expect(badge.querySelector(".jn-sr").textContent).toBe(spoken);
  }],
  [/^the badge is a dot that reads "(.+)"$/, async (w, spoken) => {
    const badge = w.mounted.target.querySelector(".jn-badge");
    expect(badge.classList.contains("jn-badge--dot")).toBe(true);
    expect(badge.textContent).toBe(spoken);
  }],
  [/^the icon is hidden from screen readers$/, async w => { expect(w.mounted.target.querySelector("svg.jn-icon")?.getAttribute("aria-hidden")).toBe("true"); }],
  [/^the icon is not drawn$/, async w => { expect(w.mounted.target.querySelector("svg")).toBe(null); }],
  // Counts what assistive technology sees: role=none and aria-hidden parts are left out.
  [/^screen readers find (no|one|\d+) (\w+?)s?$/, async (w, n, role) => {
    const want = n === "no" ? 0 : n === "one" ? 1 : Number(n);
    expect(await page.elementLocator(w.mounted.target).getByRole(role).all()).toHaveLength(want);
  }],
  [/^the (\w+) is (upright|across)$/, async (w, role, how) => {
    const line = w.mounted.target.querySelector(".jn-separator").getBoundingClientRect();
    expect(how === "upright" ? line.height > line.width : line.width > line.height).toBe(true);
    // A real separator also tells screen readers which way it runs (horizontal is the default).
    const sep = w.mounted.target.querySelector('[role="separator"]');
    if (sep) expect(sep.getAttribute("aria-orientation") ?? "horizontal").toBe(how === "upright" ? "vertical" : "horizontal");
  }],
  [/^the shortcut shows "(.+)" and reads "(.+)"$/, async (w, shown, spoken) => {
    const kbd = w.mounted.target.querySelector("kbd.jn-kbd");
    // Each key is its own keycap; the step lists them with spaces between.
    expect([...kbd.querySelectorAll(".jn-kbd__key")].map(k => k.textContent).join(" ")).toBe(shown);
    expect(kbd.querySelector(".jn-sr").textContent).toBe(spoken);
  }],
  [/^the text "(.+)" is read$/, async (w, text) => {
    const node = [...w.mounted.target.querySelectorAll("*")].find(e => e.textContent === text && !e.children.length);
    expect(node, `no element holds "${text}"`).toBeTruthy();
    expect(node.closest('[aria-hidden="true"]'), "it sits inside aria-hidden").toBe(null);
  }],
  // BarChart: a label and its value are in one list item.
  [/^the text "(.+)" stands beside "(.+)"$/, async (w, label, value) => {
    const row = [...w.mounted.target.querySelectorAll("li")].find(li => li.textContent.includes(label));
    expect(row?.textContent).toContain(value);
  }],
  [/^the bar for "(.+)" fills (\d+) percent$/, async (w, label, pct) => {
    const row = [...w.mounted.target.querySelectorAll("li")].find(li => li.textContent.includes(label));
    const svg = row.querySelector("svg").getBoundingClientRect(), bar = row.querySelector("rect").getBoundingClientRect();
    expect(Math.round((bar.width / svg.width) * 100)).toBe(Number(pct));
  }],
  [/^the line starts at the bottom and ends at the top$/, async w => {
    const line = w.mounted.target.querySelector("polyline"), box = line.ownerSVGElement.viewBox.baseVal;
    const pts = [...line.points];
    expect(pts[0].y).toBe(box.height);
    expect(pts.at(-1).y).toBe(0);
  }],
  [/^there is no sparkline$/, async w => { expect(w.mounted.target.querySelector(".jn-sparkline")).toBe(null); }],
  // Right to left: the drawing is mirrored, so its start (first point, bar base) is on the right.
  [/^the first point is drawn on the right$/, async w => {
    const svg = w.mounted.target.querySelector("polyline").ownerSVGElement, box = svg.getBoundingClientRect();
    const first = svg.createSVGPoint(); [first.x, first.y] = [svg.querySelector("polyline").points[0].x, 0];
    const at = first.matrixTransform(svg.getScreenCTM());
    expect(at.x).toBeGreaterThan(box.left + box.width / 2);
  }],
  [/^the bar for "(.+)" starts on the right$/, async (w, label) => {
    const row = [...w.mounted.target.querySelectorAll("li")].find(li => li.textContent.includes(label));
    const svg = row.querySelector("svg").getBoundingClientRect(), bar = row.querySelector("rect").getBoundingClientRect();
    expect(Math.round(bar.right)).toBe(Math.round(svg.right));
    expect(bar.left).toBeGreaterThan(svg.left + 1);
  }],
  [/^there is no badge$/, async w => { expect(w.mounted.target.querySelector(".jn-badge")).toBe(null); }],
  [/^the clipboard holds "(.*)"$/, async (w, text) => { await expect.poll(() => w.clipboard).toBe(text); }],
  [/^the last status reads "(.*)"$/, async (w, text) => {
    await expect.poll(() => [...w.mounted.target.querySelectorAll("[role=status]")].at(-1)?.textContent.trim()).toBe(text);
  }],
  [/^the (status|alert) reads "(.*)"$/, async (w, role, text) => {
    await expect.poll(() => w.mounted.target.querySelector(`[role=${role}]`)?.textContent.trim()).toBe(text);
  }],
  [/^the symbol is hidden from screen readers$/, async w => {
    expect(w.mounted.target.querySelector(".jn-message__icon").getAttribute("aria-hidden")).toBe("true");
  }],
  [/^the combobox "(.+)" shows "(.*)"$/, async (w, name, label) => {
    await expect.poll(() => { const s = el(w, "combobox", name); return s.options ? s.options[s.selectedIndex]?.textContent : s.value; }).toBe(label);
  }],
  [/^the typed part is quieter in the suggestions: (.+)$/, async (w, list) => {
    const want = JSON.parse(`[${list}]`);
    await expect.poll(() => [...(CSS.highlights.get("jn-typed") ?? [])].filter(r => w.mounted.target.contains(r.startContainer)).map(r => r.toString())).toEqual(want);
  }],
  [/^the list of options is (open|closed)$/, async (w, state) => {
    await expect.poll(() => w.mounted.target.querySelector("[role=combobox]").getAttribute("aria-expanded")).toBe(String(state === "open"));
  }],
  [/^the card has (\d+) links?$/, async (w, n) => { expect(w.mounted.target.querySelectorAll("a")).toHaveLength(Number(n)); }],
  [/^a click on the picture reaches the link "(.+)"$/, async (w, name) => {
    const box = w.mounted.target.querySelector(".jn-card__media").getBoundingClientRect();
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest("a")).toBe(el(w, "link", name));
  }],
  [/^a click on the body does not reach the link$/, async w => {
    const box = w.mounted.target.querySelector(".jn-card__body").getBoundingClientRect();
    expect(document.elementFromPoint(box.left + 4, box.top + box.height / 2)?.closest("a")).toBe(null);
  }],
  [/^the page knows the filter bar's height$/, async w => {
    const bar = w.mounted.target.querySelector(".jn-filterbar");
    await expect.poll(() => document.documentElement.style.getPropertyValue("--jn-filterbar-height")).toBe(`${Math.ceil(bar.getBoundingClientRect().height)}px`);
  }],
  [/^the dialog is modal$/, async w => { expect(w.mounted.target.querySelector("dialog").matches(":modal")).toBe(true); }],
  [/^the disclosure "(.+)" is (open|closed)$/, async (w, text, state) => {
    const details = summary(w, text).parentElement;
    await expect.poll(() => details.open).toBe(state === "open");
  }],
  [/^the link "(.+)" is marked as the current page$/, async (w, name) => {
    expect(el(w, "link", name).getAttribute("aria-current")).toBe("page");
  }],
  [/^the link "(.+)" is marked as the open row$/, async (w, name) => {
    await expect.poll(() => [...w.mounted.target.querySelectorAll("a[aria-current]")].map(a => `${a.textContent.trim()} ${a.getAttribute("aria-current")}`)).toEqual([`${name} true`]);
  }],
  [/^there is no navigation$/, async w => { expect(w.mounted.target.querySelector("nav")).toBe(null); }],
  [/^the drawer is at the end edge$/, async w => {
    const box = w.mounted.target.querySelector("dialog").getBoundingClientRect();
    expect(Math.round(box.right)).toBe(document.documentElement.clientWidth);
    expect(box.left).toBeGreaterThan(0);
  }],
  [/^the text "(.+)" is marked as the current page$/, async (w, text) => {
    const current = w.mounted.target.querySelector("[aria-current=page]");
    expect(current?.textContent.trim()).toBe(text);
    expect(current.closest("a")).toBe(null);
  }],
  [/^the text "(.+)" is marked as the current step$/, async (w, text) => {
    const current = w.mounted.target.querySelectorAll("[aria-current=step]");
    expect(current).toHaveLength(1);
    expect(current[0].querySelector(".jn-stepper__label")?.textContent.trim() ?? current[0].textContent.trim()).toBe(text);
  }],
  [/^the slider "(.+)" is at (\d+)$/, async (w, name, n) => { await expect.poll(() => el(w, "slider", name).value).toBe(n); }],
  [/^the chart tooltip says "(.+)"$/, async (w, text) => {
    const tip = w.mounted.target.querySelector(".jn-chart__tip");
    await expect.poll(() => [tip.textContent, getComputedStyle(tip).visibility]).toEqual([text, "visible"]);
  }],
  [/^the chart tooltip is hidden$/, async w => {
    await expect.poll(() => getComputedStyle(w.mounted.target.querySelector(".jn-chart__tip")).visibility).toBe("hidden");
  }],
  [/^the slider "(.+)" reads "(.+)"$/, async (w, name, text) => {
    await expect.poll(() => el(w, "slider", name).getAttribute("aria-valuetext")).toBe(text);
  }],
  [/^the link "(.+)" leads to "(.+)"$/, async (w, name, href) => { expect(el(w, "link", name).getAttribute("href")).toBe(href); }],
  [/^the first link is "(.+)"$/, async (w, name) => { expect(w.mounted.target.querySelector("a")?.textContent.trim()).toBe(name); }],
  // On screen: the element's box overlaps the viewport. A skip link waits off screen until it is focused.
  [/^the link "(.+)" is (on|off) screen$/, async (w, name, where) => {
    await expect.poll(() => {
      const r = el(w, "link", name).getBoundingClientRect();
      return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    }).toBe(where === "on");
  }],
  [/^the list "(.+)" has (\d+) items?$/, async (w, name, n) => { expect(el(w, "list", name).querySelectorAll(":scope > li")).toHaveLength(Number(n)); }],
  // Placement on the time axis: compares the rendered boxes, so it checks the CSS variables set from data-*.
  [/^the button "(.+)" sits (below|beside) the button "(.+)"$/, async (w, a, where, b) => {
    await expect.poll(() => {
      const ra = el(w, "button", a).getBoundingClientRect(), rb = el(w, "button", b).getBoundingClientRect();
      return where === "below" ? ra.top >= rb.bottom - 1 : Math.abs(ra.top - rb.top) < 1 && ra.left >= rb.right - 1;
    }).toBe(true);
  }],
  [/^the code "(.+)" fills its box and sits below the button "(.+)"$/, async (w, name, button) => {
    const code = w.mounted.target.querySelector(`pre[aria-label="${name}"]`), box = code.closest(".jn-code");
    expect(code.tabIndex).toBe(0);
    await expect.poll(() => {
      const rc = code.getBoundingClientRect(), rbox = box.getBoundingClientRect(), rb = el(w, "button", button).getBoundingClientRect();
      return rc.width >= rbox.width - 2 && rc.top >= rb.bottom - 1;
    }).toBe(true);
  }],
  [/^the code "(.+)" (scrolls|wraps)$/, async (w, name, how) => {
    const code = w.mounted.target.querySelector(`pre[aria-label="${name}"]`);
    await expect.poll(() => code.scrollWidth > code.clientWidth).toBe(how === "scrolls");
  }],
  [/^no two time labels overlap$/, async w => {
    await expect.poll(() => {
      const r = [...w.mounted.target.querySelectorAll(".jn-timeline__tick")].map(t => t.getBoundingClientRect()).filter(b => b.width);
      return r.length > 1 && r.every((b, i) => !i || b.left >= r[i - 1].right);
    }).toBe(true);
  }],
  [/^the code "(.+)" has (\d+) lines?$/, async (w, name, n) => {
    const code = w.mounted.target.querySelector(`pre[aria-label="${name}"]`);
    expect(code.textContent.split("\n")).toHaveLength(Number(n));
  }],
  [/^"(.+)" in the code "(.+)" is marked as (\w+)$/, async (w, text, name, type) => {
    const code = w.mounted.target.querySelector(`pre[aria-label="${name}"]`);
    expect([...code.querySelectorAll(`.jn-code__${type}`)].map(e => e.textContent)).toContain(text);
  }],
  [/^the code "(.+)" shows line numbers that are not part of its text$/, async (w, name) => {
    const code = w.mounted.target.querySelector(`pre[aria-label="${name}"]`), first = code.querySelector(".jn-code__line");
    expect(getComputedStyle(first, "::before").content).toMatch(/counter/);
    expect(code.textContent.startsWith("1")).toBe(false);
  }],
  [/^the column "(.+)" is (sorted (ascending|descending)|not sorted)$/, async (w, name, _, direction) => {
    const head = expect.element(byRole(w, "columnheader", name));
    await (direction ? head.toHaveAttribute("aria-sort", direction) : head.not.toHaveAttribute("aria-sort"));
  }],
  [/^the table "(.+)" starts with "(.+)"$/, async (w, name, text) => {
    await expect.poll(() => el(w, "table", name).tBodies[0].rows[0].cells[0].textContent).toBe(text);
  }],
  [/^there is a banner$/, async w => { expect(w.mounted.target.querySelector("header")).not.toBe(null); }],
  [/^no other link is marked as the current page$/, async w => {
    expect(w.mounted.target.querySelectorAll("[aria-current]")).toHaveLength(1);
  }],
  [/^the progressbar "(.+)" reports (\d+)$/, async (w, name, n) => {
    await expect.poll(() => el(w, "progressbar", name).getAttribute("aria-valuenow")).toBe(n);
  }],
  [/^the progressbar "(.+)" is filled to (\d+)%$/, async (w, name, n) => {
    // Set through the CSSOM, never as a style attribute in the markup (strict CSP).
    await expect.poll(() => getComputedStyle(el(w, "progressbar", name)).getPropertyValue("--jn-progress").trim()).toBe(`${n}%`);
  }],
  [/^the progressbar "(.+)" has no fill value$/, async (w, name) => {
    expect(el(w, "progressbar", name).style.getPropertyValue("--jn-progress")).toBe("");
  }],
  [/^the progressbar "(.+)" reports no value$/, async (w, name) => {
    await expect.poll(() => el(w, "progressbar", name).hasAttribute("aria-valuenow")).toBe(false);
  }],
];
