// The weak-prompt check (evals/) is only worth something if its scorer has no false alarms: every registry example
// is recognized as its component and has no problem.
import { describe, expect, test } from "vitest";
import { score } from "../evals/score.mjs";
import { loadRegistry } from "../scripts/registry-lib.mjs";

const { elements, byId } = loadRegistry();
const { prompts } = JSON.parse(await import("node:fs").then(fs => fs.readFileSync(new URL("../evals/prompts.json", import.meta.url), "utf8")));
const nothing = { expect: [], avoid: [] };

describe("weak-prompt scorer", () => {
  test.each(elements.filter(e => e.kind === "component").flatMap(e => e.examples.map(ex => [e.id, ex.name, ex.html])))("%s, %s: recognized, no false alarm", (id, name, html) => {
    const { missing, problems } = score(html, { expect: [[id]], avoid: [] });
    delete problems["more than one primary button"]; // an example may show several
    expect({ missing, problems }).toEqual({ missing: [], problems: {} });
  });

  test("finds what an agent gets wrong", () => {
    const { problems } = score(`<style>.jn-button { padding: 9px } .x { color: #ff0000; background: linear-gradient(red, blue) }</style>
      <button class="jn-button jn-button--huge"><span class="jn-button__label">Save</span></button><button>Go</button><div onclick="x()">Open</div>
      <p style="color: var(--jn-color-brand)">Text</p>`, nothing);
    expect(Object.keys(problems)).toEqual(expect.arrayContaining(["invented class", "restyled component", "raw color", "raw size", "bare control", "handler on a non-button", "unknown token"]));
  });

  test("sees what a script writes, a restyled component behind an own class, and a part missing in one of two", () => {
    const page = '<style>.big { padding: var(--jn-space-6) }</style><button class="jn-button big"><span class="jn-button__label">Save</span></button>';
    const { problems } = score(page, nothing, `${page}<button type="submit">Go</button><div onclick="x()">Open</div><div class="jn-check"><input class="jn-check__input" type="checkbox"><label class="jn-check__label">A</label></div><div class="jn-check"><input class="jn-check__input" type="checkbox">B</div>`);
    expect(problems["restyled component"]).toEqual([".big"]);
    expect(problems["bare control"]).toEqual(['<button type="submit">']);
    expect(problems["handler on a non-button"]).toHaveLength(1);
    expect(problems["part missing"]).toEqual(["checkbox: .jn-check__label on 1 of 2"]);
  });

  test("every prompt names elements that exist", () => {
    for (const p of prompts) for (const id of [...p.expect.flat(), ...p.avoid]) expect(byId.has(id), `${p.id}: ${id}`).toBe(true);
  });
});
