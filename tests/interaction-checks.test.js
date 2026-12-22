// The accessibility, focus, keyboard and motion checks catch the forms people actually write. Each sample
// runs through the same code as in scripts/check-registry.mjs.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { violations } from "../scripts/check-lib.mjs";

const checks = ["focus", "keyboard", "motion"].flatMap(id => JSON.parse(readFileSync(new URL(`../registry/foundations/${id}.json`, import.meta.url))).checks);
const breaks = (id, text) => {
  const c = checks.find(c => c.id === id);
  return violations({ ...c, allow: [], unless: undefined }, c.css ? "css" : c.tag ? "tag" : "source", { name: "x", text }).length > 0;
};

const CASES = {
  "outline-none": {
    caught: ["outline: none;", "outline: medium none;", "outline: 0px;", "outline: transparent;", "outline-color: transparent;", "outline-width: 0rem;"],
    fine: ["outline: 0.5rem solid red;", "outline: var(--jn-focus-width) solid transparent;", "outline-offset: 0;"],
  },
  "click-on-div": {
    caught: ["<div onClick={x}>", "<div onKeyDown={() => 1} onClick={x}>", "<li onClick={x}>", "<div\n  className=\"a\"\n  onClick={x}>", '<li :key="k"\n  @click.stop="x">', '<td @click="x">', '<span v-on:click="x">'],
    fine: ['<button type="button" onClick={x}>', '<div className="a"><button onClick={x}>'],
  },
  "pointer-only": { caught: ["onPointerDown={x}", "onpointerup={x}", "onMouseEnter={x}", "ondblclick={x}", '@contextmenu="x"'], fine: ["onPointerMove={x}", "onClick={x}"] },
  "positive-tabindex": {
    caught: ["tabIndex={2}", 'tabindex="1"', "el.tabIndex = 2;", 'tabindex: "1",'],
    fine: ['tabindex="0"', "tabIndex={cell.stop ? 0 : -1}", "item.tabIndex = item === target ? 0 : -1;", "tabIndex={-1}"],
  },
  "img-without-alt": { caught: ["<img src=x>", "<img\n  src=x>", '<img src=x data-alt="1">'], fine: ['<img src=x alt="">', '<img\n  src=x\n  alt="">', '<img :src="s" :alt="a">', '<img{{ jn_attrs({"src": s, "alt": a}) }}>'] },
  "enter-while-composing": {
    caught: ['if (event.key === "Enter")', 'if (event.key !== "Enter") return;', 'case "Enter":', 'if (["Enter", " "].includes(event.key))'],
    fine: ['const HOLD_KEYS = [" ", "Enter"];'],
  },
  "layout-transition": {
    caught: ["transition: width 1s;", "  width 1s ease;", "transition: var(--jn-motion-fast);", "transition: translate 1s, grid-template-rows 1s;",
      "transition: flex-basis 1s", "transition: font-size 1s", "transition: inset 1s", "transition: gap 1s", "transition: border-width 1s", "transition: all 1s"],
    fine: ["transition: translate var(--jn-motion-fast);", "transition: border-color var(--jn-motion-fast), background-color var(--jn-motion-fast);", "  width: var(--jn-space-2);",
      "  overlay var(--jn-motion-slow) allow-discrete, display var(--jn-motion-slow) allow-discrete;"],
  },
  "scale-from-zero": { caught: ["scale: 0;", "scale: 0 0;", "transform: scale(0, 0)", "transform: scale(0.0)", "scale(.0)"], fine: ["scale: 0.97;", "transform: scaleX(0);", "transform: scale(0.5)"] },
  "reduced-motion": { caught: ["transition: translate 1s;", "transition-duration: 1s;", "animation-name: x;", "scroll-behavior: smooth;"], fine: ["transform: none;"] },
};

describe("foundation checks", () => {
  for (const [id, { caught, fine }] of Object.entries(CASES)) {
    test(id, () => {
      expect(caught.filter(line => !breaks(id, line)), "missed").toEqual([]);
      expect(fine.filter(line => breaks(id, line)), "false alarm").toEqual([]);
    });
  }
});
