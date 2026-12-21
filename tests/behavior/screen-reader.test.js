// What a screen reader announces (#133). The virtual screen reader of Guidepup walks every registry example
// from start to end, following the W3C name and role computation (ACCNAME, HTML-AAM, CORE-AAM).
// - React, Vue, Svelte and Jinja must announce exactly the same.
// - No control may be announced without a name.
// - The transcript of each component is committed in docs/screen-reader/<id>.md and shown on its docs page,
//   so a change in what is announced shows up in review. Update with `npx vitest run -u` after a deliberate change.
// A simulation, not a real screen reader: NVDA and VoiceOver run in .github/workflows/screen-readers.yml.
import { afterEach, describe, expect, test } from "vitest";
import { virtual } from "@guidepup/virtual-screen-reader";
import "@codecaros/joinery-core/joinery.css";
import { mountComponent } from "./mount.js";

const FRAMEWORKS = ["react", "vue", "svelte", "jinja"];
const ROLES = "button|link|textbox|searchbox|checkbox|radio|switch|combobox|listbox|option|slider|spinbutton|menuitem|menuitemcheckbox|menuitemradio|tab|dialog|alertdialog";
// A role alone, or a role followed only by states and properties, means the control has no accessible name.
const STATE = /^(not )?(checked|pressed|expanded|selected|disabled|busy|invalid|required|readonly|modal|multiselectable|current [a-z]+|has popup [a-z]+|autocomplete [a-z ]+|\d+ controls?|orientated [a-z]+|(max|min) value .*|value .*|position \d+|set size \d+|level \d+|key shortcuts .*|mixed)$/;
const ROLE_FIRST = new RegExp(`^(${ROLES})(,|$)`);
const nameless = phrase => ROLE_FIRST.test(phrase) && phrase.split(", ").slice(1).every(part => STATE.test(part));
const LIMIT = 400;
// Structural phrases: a role, optionally with its name and state, or the end of one. Everything else is text.
const STRUCTURE = new RegExp(`^(end of )?(document|${ROLES}|paragraph|list|listitem|region|group|heading|navigation|banner|main|contentinfo|complementary|search|form|table|rowgroup|row|cell|columnheader|rowheader|caption|figure|img|image|status|alert|log|progressbar|meter|separator|tooltip|tablist|tabpanel|menu|menubar|toolbar|tree|treeitem|grid|gridcell|article|blockquote|code|term|definition|note|time|mark|strong|emphasis|insertion|deletion|subscript|superscript|generic|application|math|timer|marquee)(,|$)`);

/**
 * What a person hears, without what only the simulator splits: React and Vue cut the same sentence into
 * different text nodes, which the virtual screen reader reads one by one, while a real one reads the line.
 * So adjacent text is joined, and a control's own label, read again inside it, is dropped.
 */
export function heard(log) {
  const out = [];
  for (const phrase of log.map(p => p.replace(/\s+/g, " ").trim()).filter(Boolean)) {
    const last = out.at(-1);
    if (!STRUCTURE.test(phrase) && last !== undefined && !STRUCTURE.test(last)) out[out.length - 1] = `${last} ${phrase}`.replace(/\s+([:;,.!?)])/g, "$1").replace(/\(\s+/g, "(");
    else out.push(phrase);
  }
  // [role, name] [name] [end of role, name] reads as [role, name].
  return out.filter((p, i) => !(i > 0 && !STRUCTURE.test(p) && out[i - 1].includes(p) && out[i + 1] === `end of ${out[i - 1]}`))
    .filter((p, i, list) => !(p.startsWith("end of ") && list[i - 1] === p.slice(7) ));
}

const components = Object.values(import.meta.glob("../../registry/components/*.json", { import: "default", eager: true }));
const variants = el => el.examples.flatMap(ex => {
  const opens = (el.props ?? []).some(p => p.name === "open") && !ex.props?.open;
  return opens ? [ex, { ...ex, name: `${ex.name}, open`, props: { ...ex.props, open: true } }] : [ex];
});

let mounted;
afterEach(async () => { await virtual.stop(); mounted?.destroy(); mounted = undefined; });

/** Everything the virtual screen reader says when it reads the example from start to end. */
async function transcript(framework, name, example) {
  mounted = await mountComponent(framework, name, example);
  // The virtual screen reader reads the checked and selected attributes; browsers and real screen readers use
  // the properties, which frameworks set without the attribute. Mirror them first.
  for (const input of document.querySelectorAll("input[type=checkbox], input[type=radio]")) input.toggleAttribute("checked", input.checked);
  for (const option of document.querySelectorAll("option")) option.toggleAttribute("selected", option.selected);
  for (const input of document.querySelectorAll("input[type=checkbox]")) if (input.indeterminate) input.setAttribute("aria-checked", "mixed");
  await virtual.start({ container: document.body });
  let i = 0;
  for (; i < LIMIT; i++) {
    const before = (await virtual.spokenPhraseLog()).length;
    await virtual.next();
    const log = await virtual.spokenPhraseLog();
    if (log.at(-1) === "end of document" || (log.length > before && log.at(-1) === log.at(-2) && log.at(-1) === "document")) break;
  }
  const log = (await virtual.spokenPhraseLog()).map(p => p.replace(/\s+/g, " ").trim()).filter((p, i, all) => p && !(p === "document" && i > 0 && all[i - 1] === "document"));
  await virtual.stop();
  mounted.destroy(); mounted = undefined;
  // A long grid (a year of days) is cut after LIMIT steps; what was read is still compared.
  if (i === LIMIT) log.cut = true;
  return log;
}

for (const el of components) {
  describe(el.name, () => {
    test("announces the same in every framework, names every control", async () => {
      const sections = [];
      for (const ex of variants(el)) {
        const logs = {};
        const raws = {};
        for (const framework of FRAMEWORKS) {
          raws[framework] = await transcript(framework, el.name, ex);
          logs[framework] = heard(raws[framework]);
        }
        // Joining text (heard) must not hide a lost role, name or state: the structure is compared raw.
        const structure = raw => raw.filter(p => STRUCTURE.test(p) && !p.startsWith("end of "));
        for (const framework of FRAMEWORKS.slice(1)) expect(structure(raws[framework]), `${ex.name}: roles, names and states, ${framework} vs react`).toEqual(structure(raws.react));
        for (const framework of FRAMEWORKS.slice(1)) expect(logs[framework], `${ex.name}: ${framework} vs react`).toEqual(logs.react);
        // An example with nothing to read (a closed dialog) is only "document".
        const cut = raws.react.cut;
        if (logs.react.length > 1 && !cut) expect(logs.react.at(-1), `${ex.name}: reads to the end`).toBe("end of document");
        expect(raws.react.filter(nameless), `${ex.name}: controls without a name`).toEqual([]);
        sections.push(`## ${ex.name}`, "", ...logs.react.map(p => `1. ${p}`), ...(cut ? ["", `Cut after ${LIMIT} steps: the rest reads the same way.`] : []), "");
      }
      const md = [`<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->`, "",
        `# ${el.name}: what a screen reader announces`, "",
        "Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.", "",
        ...sections].join("\n");
      await expect(md).toMatchFileSnapshot(`../../docs/screen-reader/${el.id}.md`);
    });
  });
}
