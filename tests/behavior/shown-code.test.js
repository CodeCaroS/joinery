// The React code the docs show, in a browser: every field takes a new value and keeps it, the dialog opens and closes, and
// React finds nothing to complain about. (That Vue and Svelte bind both ways: tests/example-code.test.js.)
import { afterEach, beforeEach, expect, inject, test, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import "@codecaros/joinery-core/joinery.css";

let root, errors;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  document.body.className = "jn-root";
  document.body.innerHTML = "<div></div>";
  root = createRoot(document.body.firstChild);
});
afterEach(async () => { await act(async () => root.unmount()); vi.restoreAllMocks(); });

const mount = async file => {
  const { default: Example } = await import(/* @vite-ignore */ `/.examples-browser/${file}.jsx`);
  await act(async () => root.render(createElement(Example)));
};
// As typing does it: the browser's own setter, then the event React listens to.
const type = (el, value) => act(async () => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, value);
  el.dispatchEvent(new Event(el.matches("select") ? "change" : "input", { bubbles: true }));
});
const SAMPLE = { number: "7", date: "2027-01-02", email: "a@example.com", range: null, file: null };

test.each(inject("shown"))("%s", async file => {
  await mount(file);
  const stuck = [], name = el => el.id || el.textContent;
  for (const el of document.querySelectorAll("input, select, textarea")) {
    if (el.disabled || el.readOnly || !el.checkVisibility()) continue;
    if (["checkbox", "radio"].includes(el.type)) {
      const before = el.checked;
      if (el.type === "radio" && before) continue;
      await act(async () => el.click());
      if (el.checked === before) stuck.push(name(el));
      continue;
    }
    let value = el.type in SAMPLE ? SAMPLE[el.type] : "abc";
    if (el.matches("select")) value = [...el.options].find(o => o.value !== el.value)?.value;
    if (el.type === "range") value = el.value === el.min ? el.max : el.min;
    if (el.inputMode === "decimal" || el.inputMode === "numeric") value = "7";
    if (value == null) continue;
    await type(el, value);
    if (el.value !== value) stuck.push(`${name(el)}: "${el.value}", not "${value}"`);
  }
  for (const el of document.querySelectorAll("button[aria-pressed], [role=switch]")) {
    if (el.getAttribute("aria-disabled") === "true" || !el.checkVisibility()) continue;
    const attribute = el.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", before = el.getAttribute(attribute);
    if (el.matches(".jn-segmented__option, .jn-calendar__day") && before === "true") continue; // one stays chosen
    await act(async () => el.click());
    if (el.isConnected && el.getAttribute(attribute) === before) stuck.push(name(el));
  }
  expect(stuck).toEqual([]);
  expect(errors.mock.calls.map(c => c.slice(0, 3).join(" "))).toEqual([]);
});

test("the button of the settings page opens the dialog, and both answers close it", async () => {
  await mount("settings-page");
  const dialog = document.querySelector("dialog");
  const press = text => act(async () => [...document.querySelectorAll(text === "open" ? "main button.jn-button--danger" : "dialog button")].find(b => text === "open" || b.textContent === text).click());
  for (const answer of ["Keep account", "Delete account"]) {
    await press("open");
    expect(dialog.open).toBe(true);
    await press(answer);
    expect(dialog.open).toBe(false);
  }
});
