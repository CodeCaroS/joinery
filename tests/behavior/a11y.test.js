// axe-core over every registry example, mounted in React, Vue, Svelte and Jinja, in every theme and both
// color schemes: no WCAG 2.0, 2.1 or 2.2 A/AA violation may be found. Components with an open state
// (Dialog, BottomSheet, CommandMenu, ...) are also checked open, since axe skips hidden content.
import { afterEach, describe, expect, test } from "vitest";
import axe from "axe-core";
import { page } from "vitest/browser";
import "@codecaros/joinery-core/joinery.css";
import { mountComponent } from "./mount.js";
import { setTheme } from "@codecaros/joinery-core/behaviors/theme.js";
import { THEMES } from "@codecaros/joinery-core/behaviors/themes.js";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];
// Every built-in theme, light and dark.
const LOOKS = THEMES.flatMap(({ value }) => [[value, "light"], [value, "dark"]]);
const root = document.documentElement;
// As in an app: the page itself carries the paper color and the text color (base.css).
document.body.classList.add("jn-root");
let mounted;
afterEach(() => { mounted?.destroy(); mounted = undefined; delete root.dataset.theme; delete root.dataset.scheme; });

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
// Popups without an "open" prop, opened the way a person opens them.
const POPUPS = {
  Menu: t => t.querySelector(".jn-menu__button")?.click(),
  Combobox: t => pressDown(t.querySelector('[role="combobox"]')),
  Autocomplete: t => pressDown(t.querySelector('[role="combobox"]')),
  Tooltip: t => t.querySelector(".jn-tooltip > :first-child")?.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })),
};
const pressDown = input => { input?.focus(); input?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true })); };
const variants = el => el.examples.flatMap(ex => {
  const opens = (el.props ?? []).some(p => p.name === "open") && !ex.props?.open;
  if (opens) return [ex, { ...ex, name: `${ex.name}, open`, props: { ...ex.props, open: true } }];
  return POPUPS[el.name] ? [ex, { ...ex, name: `${ex.name}, popup open`, popup: POPUPS[el.name] }] : [ex];
});
// Rules turned off for one component, each with its reason. Keep this list short.
const OFF = {
  // An open parent item of a tree holds its children (role=group), so axe counts their text as the parent's
  // visible label. The parent is named by its own row (aria-labelledby), which is the label people see; the
  // children are items with names of their own. This is the WAI-ARIA tree structure, not a mismatch.
  TreeView: ["label-content-name-mismatch"],
};
const describeViolation = v => `${v.id}: ${v.help}\n${v.nodes.map(n => `  ${n.target.join(" ")}: ${n.failureSummary}`).join("\n")}`;

for (const el of components) {
  describe(el.name, () => {
    for (const ex of variants(el)) {
      for (const framework of ["react", "vue", "svelte", "jinja"]) {
        test(`${ex.name} (${framework})`, async () => {
          mounted = await mountComponent(framework, el.name, ex);
          if (ex.popup) { ex.popup(mounted.target); await new Promise(r => setTimeout(r, 800)); } // the tooltip waits 700 ms
          for (const [theme, scheme] of LOOKS) {
            await setTheme(root, { theme, scheme });
            // Colors are checked at rest: after a dialog's entrance and any other running animation.
            // (Endless and scroll-driven animations never finish and are left out.)
            const finite = document.getAnimations().filter(a => a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity);
            await Promise.all(finite.map(a => a.finished.catch(() => {})));
            // A modal dialog makes the rest of the page inert, so the check runs on the whole document.
            const { violations } = await axe.run(document, { runOnly: { type: "tag", values: TAGS }, resultTypes: ["violations"],
              rules: Object.fromEntries((OFF[el.name] ?? []).map(id => [id, { enabled: false }])) });
            expect(violations.map(describeViolation), `${theme} ${scheme}`).toEqual([]);
          }
        });
      }
    }
  });
}

// Reflow (WCAG 1.4.10) and text resize (1.4.4): every example fits a 320 px wide window without
// scrolling sideways, and still fits when the text is twice as large (640 px window, 200% root font).
describe("Reflow", () => {
  afterEach(async () => { root.style.removeProperty("font-size"); root.removeAttribute("dir"); await page.viewport(414, 896); });
  for (const el of components) {
    for (const ex of variants(el)) {
      test(`${el.name}: ${ex.name}`, async () => {
        // Also right to left (#99): a mirrored layout must not overflow either.
        for (const [width, fontSize, dir] of [[320, null, "ltr"], [640, "200%", "ltr"], [320, null, "rtl"]]) {
          await page.viewport(width, 800);
          if (fontSize) root.style.setProperty("font-size", fontSize); else root.style.removeProperty("font-size");
          root.dir = dir;
          for (const framework of ["react", "vue", "svelte", "jinja"]) {
            mounted = await mountComponent(framework, el.name, ex);
            expect(root.scrollWidth, `${framework} at ${width} px${fontSize ? `, text ${fontSize}` : ""}, ${dir}`).toBeLessThanOrEqual(width);
            mounted.destroy(); mounted = undefined;
          }
        }
      });
    }
  }
});

// Mobile input (#81): iOS zooms into a form control whose text is smaller than 16px, so every input,
// select and textarea in every example is at least 16px. The HTML is the same in all four integrations
// (parity.test.js), so React is enough here.
describe("Form controls are at least 16px", () => {
  const withControls = components.filter(el => el.examples?.some(ex => /<(input|select|textarea)\b/.test(ex.html)));
  for (const el of withControls) {
    test(el.name, async () => {
      for (const ex of variants(el)) {
        mounted = await mountComponent("react", el.name, ex);
        // Native checkboxes, radios, ranges and file inputs show no text to zoom into.
        const controls = [...document.querySelectorAll("input, select, textarea")].filter(c => !["checkbox", "radio", "range", "file", "hidden", "color", "submit", "button", "image", "reset"].includes(c.type));
        for (const c of controls) expect(parseFloat(getComputedStyle(c).fontSize), `${ex.name}: ${c.outerHTML.slice(0, 80)}`).toBeGreaterThanOrEqual(16);
        mounted.destroy(); mounted = undefined;
      }
    });
  }
});

// Focus (the Focus foundation): the ring of every control in every example is drawn whole. No box that
// scrolls or clips (overflow other than visible) cuts it, and an inset ring differs from the fill it lies on.
const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";
const shown = s => s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 && !/transparent|rgba\(0, 0, 0, 0\)/.test(s.outlineColor);
function ringProblem(control) {
  // The ring is the control's own, or drawn for it: by a stretched link's ::after, a child (tree rows) or a
  // wrapper (file zone, rating). A thumb's ring (range) is a pseudo-element the browser does not expose.
  const candidates = [[control], [control, "::after"], ...[...control.children].map(c => [c]), [control.parentElement], [control.parentElement?.parentElement]];
  const found = candidates.find(([e, pseudo]) => e && shown(getComputedStyle(e, pseudo)));
  if (!found) return control.matches('input[type="range"]') ? null : "no focus ring";
  const [owner] = found, style = getComputedStyle(...found);
  const out = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
  // An inset ring must not vanish into the fill; a fill clipped to the content box starts inside the padding.
  const own = getComputedStyle(owner), offset = parseFloat(style.outlineOffset);
  const gap = own.backgroundClip === "content-box" ? parseFloat(own.paddingTop) : 0;
  if (-offset > gap && style.outlineColor === own.backgroundColor) return "ring in the color of the fill";
  const r = owner.getBoundingClientRect();
  for (let box = owner.parentElement; box && box !== document.body; box = box.parentElement) {
    const s = getComputedStyle(box);
    if (s.overflowX === "visible" && s.overflowY === "visible") continue;
    const b = box.getBoundingClientRect(), edge = side => parseFloat(s[`border${side}Width`]);
    const margin = s.overflowX === "clip" ? parseFloat(s.overflowClipMargin) || 0 : 0;
    const cut = Math.max(b.left + edge("Left") - margin - (r.left - out), b.top + edge("Top") - margin - (r.top - out),
      r.right + out - (b.right - edge("Right") + margin), r.bottom + out - (b.bottom - edge("Bottom") + margin));
    if (cut > 0.5) return `ring cut by ${cut.toFixed(1)} px by .${[...box.classList].join(".") || box.tagName}`;
  }
  return null;
}
function ringProblems(target) {
  const problems = [];
  for (const control of target.querySelectorAll(FOCUSABLE)) {
    if (control.disabled || !control.getClientRects().length) continue;
    control.focus({ focusVisible: true });
    control.scrollIntoView({ block: "nearest", inline: "nearest" }); // as tabbing to a half-hidden control does
    if (document.activeElement !== control) continue;
    const problem = ringProblem(control);
    if (problem) problems.push(`${control.className || control.tagName} "${control.textContent.trim().slice(0, 30)}": ${problem}`);
  }
  return problems;
}
const settled = () => Promise.all(document.getAnimations().filter(a => a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity).map(a => a.finished.catch(() => {})));

describe("Focus ring is drawn whole", () => {
  for (const el of components) {
    test(el.name, async () => {
      for (const ex of variants(el)) {
        mounted = await mountComponent("react", el.name, ex);
        if (ex.popup) ex.popup(mounted.target);
        await settled();
        expect(ringProblems(mounted.target), ex.name).toEqual([]);
        mounted.destroy(); mounted = undefined;
      }
    });
  }
  // No example puts a control inside a Disclosure, but apps do: its growing box must not cut the ring.
  test("a control at the edge of an open Disclosure", async () => {
    const el = components.find(c => c.name === "Disclosure");
    mounted = await mountComponent("react", "Disclosure", { ...el.examples[0], props: { ...el.examples[0].props, open: true } });
    mounted.target.querySelector(".jn-disclosure__body").prepend(Object.assign(document.createElement("button"), { type: "button", className: "jn-button jn-button--secondary", textContent: "Inside" }));
    await settled();
    expect(ringProblems(mounted.target)).toEqual([]);
  });
});

// Motion (WCAG 2.2.2): what moves beside other content stops within 5 seconds, unless it shows that work is
// still running (loading and progress indicators), which is essential.
const ENDLESS = ".jn-progress__fill, .jn-button[aria-busy='true'], .jn-activity__glyph";
describe("Motion that does not stop", () => {
  for (const el of components) {
    test(el.name, async () => {
      for (const ex of variants(el)) {
        mounted = await mountComponent("react", el.name, ex);
        for (const a of document.getAnimations()) {
          if (!a.animationName || a.timeline !== document.timeline) continue;
          const { endTime } = a.effect.getComputedTiming();
          const target = a.effect.target, what = `${ex.name}: ${a.animationName} on .${target.className}`;
          if (endTime === Infinity) expect(target.matches(ENDLESS), `${what} never stops`).toBe(true);
          else expect(endTime, what).toBeLessThanOrEqual(5000);
        }
        mounted.destroy(); mounted = undefined;
      }
    });
  }
});

// Focus Not Obscured (WCAG 2.4.11): a control that gets focus is never entirely hidden under the bottom bar
// or the undo toast. The list sits in the same container as the bar, as in an app.
describe("Focus not obscured", () => {
  const example = name => components.find(c => c.name === name).examples[0];
  const cases = [["BottomBar", example("BottomBar"), ".jn-bar"], ["UndoToast", example("UndoToast"), ".jn-toast__box"]];

  for (const [name, example, cover] of cases) {
    for (const framework of ["react", "vue", "svelte", "jinja"]) {
      test(`${name} (${framework})`, async () => {
        const list = document.createElement("div");
        list.append(...Array.from({ length: 40 }, (_, i) => Object.assign(document.createElement("button"), { type: "button", textContent: `Item ${i + 1}`, className: "jn-button jn-button--secondary" })));
        list.style.cssText = "display: grid; gap: 8px";
        mounted = await mountComponent(framework, name, example);
        mounted.target.prepend(list);
        try {
          for (const button of list.querySelectorAll("button")) {
            button.focus();
            const covering = document.querySelector(cover).getBoundingClientRect();
            const focused = button.getBoundingClientRect();
            const hidden = focused.top >= covering.top && focused.bottom <= covering.bottom
              && focused.left >= covering.left && focused.right <= covering.right;
            expect(hidden, `${button.textContent} under the ${name}`).toBe(false);
          }
        } finally { scrollTo(0, 0); }
      });
    }
  }
});

// The same inside a long drawer or sheet, whose bar sticks to the top: Shift+Tab upwards brings each control
// into view below the bar.
describe("Focus not obscured by a sticky bar", () => {
  for (const [name, root, bar] of [["Drawer", ".jn-drawer", ".jn-drawer__bar"], ["BottomSheet", ".jn-sheet", ".jn-sheet__bar"]]) {
    for (const framework of ["react", "vue", "svelte", "jinja"]) {
      test(`${name} (${framework})`, async () => {
        const example = components.find(c => c.name === name).examples[0];
        mounted = await mountComponent(framework, name, { ...example, props: { ...example.props, open: true } });
        const dialog = document.querySelector(root);
        if (!dialog.open) dialog.showModal();
        const links = Array.from({ length: 40 }, (_, i) => Object.assign(document.createElement("button"), { type: "button", textContent: `Item ${i + 1}`, className: "jn-button jn-button--secondary" }));
        const list = document.createElement("div");
        list.append(...links);
        dialog.append(list);
        links.at(-1).focus();
        for (const button of links.reverse()) {
          button.focus();
          const covering = dialog.querySelector(bar).getBoundingClientRect(), focused = button.getBoundingClientRect();
          expect(focused.top, `${button.textContent} under the ${name}'s bar`).toBeGreaterThanOrEqual(covering.bottom - 1);
        }
      });
    }
  }
});

// Right to left (#99): components with a direction draw in mirror image. The part's center, measured
// across its container, sits at 1 - x when the page runs right to left.
describe("Right to left", () => {
  afterEach(() => root.removeAttribute("dir"));
  const CASES = [
    ["ProgressLine", 0, ".jn-progress__fill", ".jn-progress"],
    ["ToggleSwitch", 0, ".jn-switch__thumb", ".jn-switch__track"],
    ["Breadcrumbs", 0, ".jn-crumbs__current", ".jn-crumbs__list"],
    ["Timeline", 0, ".jn-timeline__block", ".jn-timeline__track"],
    ["Tabs", 0, ".jn-tabs__tab", ".jn-tabs__list"],
  ];
  const at = (target, part, box) => {
    const p = target.querySelector(part).getBoundingClientRect(), b = target.querySelector(box).getBoundingClientRect();
    return (p.left + p.width / 2 - b.left) / b.width;
  };
  // A context menu opens at the pointer whichever way the page runs (#166).
  const menu = components.find(c => c.name === "Menu").examples[1];
  for (const framework of ["react", "vue", "svelte", "jinja"]) {
    test(`Menu: a context menu opens at the pointer right to left (${framework})`, async () => {
      root.dir = "rtl";
      mounted = await mountComponent(framework, "Menu", menu);
      const area = mounted.target.querySelector(".jn-menu__area");
      const list = mounted.target.querySelector(".jn-menu__list");
      const open = async x => {
        area.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: x, clientY: 80, button: 2 }));
        await expect.poll(() => list.matches(":popover-open")).toBe(true);
        return list.getBoundingClientRect();
      };
      // Right to left the list grows leftward from the pointer...
      const x = document.documentElement.clientWidth - 20;
      expect(Math.abs((await open(x)).right - x)).toBeLessThan(2);
      list.hidePopover();
      // ...unless it would leave the window: then it is kept inside.
      expect(Math.abs((await open(30)).left)).toBeLessThan(2);
      list.hidePopover();
    });
  }
  for (const [name, index, part, box] of CASES) {
    const ex = components.find(c => c.name === name).examples[index];
    for (const framework of ["react", "vue", "svelte", "jinja"]) {
      test(`${name}: ${part} is mirrored (${framework})`, async () => {
        mounted = await mountComponent(framework, name, ex);
        const ltr = at(mounted.target, part, box);
        mounted.destroy();
        root.dir = "rtl";
        mounted = await mountComponent(framework, name, ex);
        await expect.poll(() => at(mounted.target, part, box)).toBeCloseTo(1 - ltr, 1);
      });
    }
  }
});
