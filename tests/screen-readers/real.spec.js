// Every named control that the virtual screen reader announces (docs/screen-reader/<id>.md) must also be
// announced by the real one: NVDA on Windows, VoiceOver on macOS. The spoken log of each example is saved
// to screen-reader-logs/ and uploaded by the workflow, so a person can read what was said.
import { screenReaderTest as test } from "@guidepup/playwright";
import { WindowsKeyCodes, WindowsModifiers } from "@guidepup/guidepup";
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

/**
 * Puts the reader at the top of the page. For NVDA, Guidepup clicks the page, presses Tab and switches focus
 * mode on and off. When Tab lands in a field, NVDA stays in focus mode (Escape only leaves it when NVDA entered
 * it by itself) and says nothing or "blank" from then on; when nothing focusable follows, Tab leaves the page
 * for the address bar (#154). So the page is inert for that moment and a plain stop is all Tab can reach. Then
 * the page comes back and the reader goes to its top.
 */
async function toWebContent(page, screenReader) {
  if (reader !== "nvda") return screenReader.navigateToWebContent();
  await page.evaluate(() => {
    const stop = document.createElement("div");
    stop.tabIndex = 0;
    stop.dataset.stop = "";
    stop.textContent = "Start";
    for (const el of document.body.children) el.inert = true;
    document.body.append(stop);
  });
  await page.bringToFront();
  await screenReader.navigateToWebContent();
  await page.evaluate(() => {
    document.querySelector("[data-stop]")?.remove();
    for (const el of document.body.children) el.inert = false;
  });
  await page.waitForTimeout(500); // NVDA reads the page anew
  await screenReader.perform({ keyCode: [WindowsKeyCodes.Home], modifiers: [WindowsModifiers.Control] });
}

mkdirSync(new URL("screen-reader-logs/", root), { recursive: true });

for (const [id, n, words] of CASES) {
  const example = registry(id).examples[n - 1];
  test(`${id}: ${example.name}`, async ({ page, screenReader }) => {
    const names = words ? words.map(name => ({ name })) : expectedNames(id, example.name);
    expect(names.length, "the transcript names at least one control").toBeGreaterThan(0);
    await page.goto(`examples/${id}-${n}.html`, { waitUntil: "load" });
    await page.locator("main, body").first().waitFor();
    await toWebContent(page, screenReader);
    // Every preview starts with its title as a heading. If the reader did not land on it, try again.
    const title = (await page.locator("h1").first().textContent()).trim().toLowerCase();
    for (let i = 0; i < 2 && !(await screenReader.spokenPhraseLog()).some(p => p.toLowerCase().includes(title)); i++) await toWebContent(page, screenReader);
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
