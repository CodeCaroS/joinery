// Every named control that the virtual screen reader announces (docs/screen-reader/<id>.md) must also be
// announced by the real one: NVDA on Windows, VoiceOver on macOS. The spoken log of each example is saved
// to screen-reader-logs/ and uploaded by the workflow, so a person can read what was said.
import { screenReaderTest as test } from "@guidepup/playwright";
import { expect } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const reader = process.platform === "darwin" ? "voiceover" : "nvda";
// The components people meet most, one example each: actions, fields, choices, layers, messages.
const CASES = [["button", 1], ["text-field", 2], ["checkbox", 1], ["toggle-switch", 1], ["select", 1], ["combobox", 1],
  ["segmented-control", 1], ["menu", 1], ["popover", 1], ["pagination", 1],
  // No named control in the transcript: the words to hear instead.
  ["disclosure", 1, ["What is read"]], ["status-message", 1, ["Saved 3 videos"]]];
const CONTROL = /^(button|link|textbox|checkbox|switch|combobox|radio|slider), ([^,]+)/;
// How each screen reader words a role: the name must be heard in a phrase that also says the role, so a
// label read as plain text, or the window title, does not count.
const SAYS = { button: /button/, link: /link/, textbox: /edit|text|field/, checkbox: /check ?box/, switch: /switch|toggle/,
  combobox: /combo ?box|pop-?up|list ?box|collapsed|expanded/, radio: /radio/, slider: /slider/ };
const STEPS = 40;

const registry = id => JSON.parse(readFileSync(new URL(`registry/components/${id}.json`, root), "utf8"));
/** The names of the controls in one example, from the virtual screen reader's transcript. */
function expectedNames(id, exampleName) {
  // Windows checkouts may have CRLF line ends.
  const md = readFileSync(new URL(`docs/screen-reader/${id}.md`, root), "utf8").replace(/\r\n/g, "\n");
  const section = md.split(/^## /m).find(s => s.startsWith(`${exampleName}\n`)) ?? "";
  const found = section.split("\n").map(l => CONTROL.exec(l.slice(3))).filter(Boolean).map(m => ({ role: m[1], name: m[2] }));
  return [...new Map(found.map(c => [`${c.role} ${c.name}`, c])).values()];
}

mkdirSync(new URL("screen-reader-logs/", root), { recursive: true });

for (const [id, n, words] of CASES) {
  const example = registry(id).examples[n - 1];
  test(`${id}: ${example.name}`, async ({ page, screenReader }) => {
    const names = words ? words.map(name => ({ name })) : expectedNames(id, example.name);
    expect(names.length, "the transcript names at least one control").toBeGreaterThan(0);
    await page.goto(`examples/${id}-${n}.html`, { waitUntil: "load" });
    await page.locator("main, body").first().waitFor();
    await screenReader.navigateToWebContent();
    // Every preview starts with its title as a heading. If the reader did not land on it, it is in the
    // browser's own UI (NVDA sometimes ends up in the address bar's list): focus the page and try again.
    const title = (await page.locator("h1").first().textContent()).trim().toLowerCase();
    // NVDA then hears only empty phrases and "expanded, list" (#154): Escape closes the address bar's
    // suggestion list, F6 moves focus from the browser's UI to the page.
    for (let i = 0; i < 3 && !(await screenReader.spokenPhraseLog()).some(p => p.toLowerCase().includes(title)); i++) {
      // Only when the page has lost focus to the browser's UI: in the page, Escape could close an example's
      // popover and F6 would move focus out to the toolbar.
      if (reader === "nvda" && !(await page.evaluate(() => document.hasFocus()))) {
        await screenReader.press("Escape");
        await screenReader.press("F6");
        await screenReader.perform(screenReader.keyboardCommands.reportCurrentFocus);
      }
      await page.bringToFront();
      await page.locator("main").click({ position: { x: 1, y: 1 } });
      await screenReader.navigateToWebContent();
    }
    // A control counts as announced when one phrase holds its role and its name. In browse mode NVDA reads a
    // field's visible label as the line before the field, so the name may also be the phrase just before it.
    const missing = phrases => names.filter(({ role, name }) => {
      const n = name.toLowerCase();
      return !phrases.some((p, i) => role ? SAYS[role].test(p) && (p.includes(n) || phrases[i - 1]?.includes(n)) : p.includes(n));
    });
    let phrases = [];
    for (let i = 0; i < STEPS && missing(phrases).length; i++) {
      await screenReader.next();
      phrases = (await screenReader.spokenPhraseLog()).map(p => p.toLowerCase().trim()).filter(Boolean);
      // Stuck on one element (a select in focus mode): moving on would only repeat it.
      if (phrases.length > 3 && phrases.slice(-3).every(p => p === phrases.at(-1))) break;
    }
    const log = await screenReader.spokenPhraseLog();
    writeFileSync(new URL(`screen-reader-logs/${reader}-${id}-${n}.txt`, root), log.join("\n") + "\n");
    // Also in the job log, since artifacts are not always at hand.
    console.log(`${reader} ${id}-${n}: ${log.join(" | ")}`);
    expect(missing(phrases).map(c => `${c.role ?? "text"}: ${c.name}`), `not announced by ${reader}`).toEqual([]);
  });
}
