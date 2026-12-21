// auto.js (#165): components added to the page later are wired, and ones taken out are destroyed, so their
// listeners do not outlive them; a component that is only moved stays wired.
import { expect, test } from "vitest";
import "@codecaros/joinery-core/behaviors/auto.js";

const settle = () => new Promise(r => setTimeout(r, 0));
const toggle = () => Object.assign(document.createElement("button"), { type: "button", className: "jn-switch", role: "switch" });

test("a component added later is wired, and destroyed once it is removed", async () => {
  const el = toggle();
  document.body.append(el);
  await settle();
  expect(el.joinery).toBeDefined();
  el.remove();
  await settle();
  expect(el.joinery).toBeUndefined();
});

test("a component moved to another place stays wired", async () => {
  const el = toggle();
  const there = document.createElement("div");
  document.body.append(el, there);
  await settle();
  there.append(el);
  await settle();
  expect(el.joinery).toBeDefined();
  there.remove();
});

test("a component inside a removed container is destroyed too", async () => {
  const wrap = document.createElement("section");
  const el = toggle();
  wrap.append(el);
  document.body.append(wrap);
  await settle();
  expect(el.joinery).toBeDefined();
  wrap.remove();
  await settle();
  expect(el.joinery).toBeUndefined();
});

test("a component removed and added back later is wired again", async () => {
  const el = toggle();
  document.body.append(el);
  await settle();
  el.remove();
  await settle();
  await settle();
  document.body.append(el);
  await settle();
  expect(el.joinery).toBeDefined();
  el.remove();
});
