// Matching for the `checks` in the foundation files, apart from check-registry.mjs so tests/checks.test.js
// can run each check against samples of what it must catch.
//
// A check names what to search with one or more of these keys, each a regular expression:
//   css     line by line over the CSS files
//   decl    over every CSS declaration of those files and tokens.css, as one "property: value" string with
//           the whitespace collapsed, so a value on the next line or a second declaration on the same line
//           is seen. Anchor on the property: "^border-radius: ". Selectors and at-rule preludes are not seen.
//   source  line by line over the components, Jinja macros, behaviors and Python helpers
//   tag     over every opening tag of the same files as source, as one string with the whitespace collapsed, so
//           an attribute on a later line is seen
//   html    line by line over the component examples
// With unless, a file that also matches unless is fine. allow: [{ file, lines? }]: the whole file, or only
// the lines (for decl: declarations, for tag: tags) that match `lines`. Patterns ignore case unless caseSensitive is true.
export const KINDS = ["css", "decl", "source", "tag", "html"];

/** The declarations of a stylesheet without comments: [{ line, text: "property: value" }]. */
export function declarations(css) {
  const out = [];
  let buffer = "", line = 1, start = 1, quote = "", depth = 0;
  const flush = () => {
    const text = buffer.replace(/\s+/g, " ").trim().replace(/\( /g, "(").replace(/ \)/g, ")").replace(/\s*:\s*/, ": ");
    if (/^-{0,2}[a-z][\w-]*: /i.test(text)) out.push({ line: start, text });
  };
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "\n") line++;
    if (quote) { if (ch === "\\") { buffer += ch + (css[++i] ?? ""); continue; } if (ch === quote) quote = ""; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (!depth && (ch === "{" || ch === "}" || ch === ";")) {
      if (ch !== "{") flush();
      buffer = "";
      continue;
    }
    if (!buffer.trim()) start = line;
    buffer += ch;
  }
  flush();
  return out;
}

/** The opening tags in component code: [{ line, text: "<li class=…>" }]. A ">" inside quotes or braces does not end one. */
export function openingTags(source) {
  const out = [];
  for (const m of source.matchAll(/<[a-zA-Z][\w.:-]*(?=[\s/>{])/g)) {
    let quote = "", depth = 0, end = m.index + m[0].length;
    for (; end < source.length; end++) {
      const ch = source[end];
      if (quote) { if (ch === "\\") end++; else if (ch === quote) quote = ""; }
      else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth <= 0) break;
    }
    out.push({ line: source.slice(0, m.index).split("\n").length, text: source.slice(m.index, end + 1).replace(/\s+/g, " ") });
  }
  return out;
}

/** The line numbers in the file { name, text } that break the check's pattern for this kind. */
export function violations(check, kind, file) {
  if (!check[kind]) return [];
  const flags = check.caseSensitive ? "" : "i";
  // An allow entry with "lines" (a regex) only allows the matching lines of the file, so a later line
  // that breaks the rule in the same file is still caught.
  const allowed = (check.allow ?? []).filter(a => a.file === file.name);
  if (allowed.some(a => !a.lines)) return [];
  if (check.unless && new RegExp(check.unless, flags).test(file.text)) return [];
  const re = new RegExp(check[kind], flags);
  const lines = kind === "decl" ? declarations(file.text) : kind === "tag" ? openingTags(file.text) : file.text.split("\n").map((text, i) => ({ line: i + 1, text }));
  return lines.filter(l => re.test(l.text) && !allowed.some(a => new RegExp(a.lines, flags).test(l.text))).map(l => l.line);
}

/** The Copy checks' words and phrases as [{ check, re, instead }]. */
export const copyPatterns = copy => copy.checks.flatMap(c => [
  ...(c.words ?? []).map(w => ({ check: c, re: new RegExp(`\\b(?:${w.word})\\b`, "i"), instead: w.instead })),
  ...(c.phrases ?? []).map(p => ({ check: c, re: new RegExp(p.phrase, "i"), instead: p.instead })),
]);

// A label as it is read: without markup, character references, punctuation and arrows around it.
const plain = text => text.replace(/<[^>]+>/g, " ")
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, n) => String.fromCodePoint(parseInt(n, hex ? 16 : 10)))
  .replace(/&[a-z]+;/gi, " ").replace(/\s+/g, " ").toLowerCase()
  .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** The buttons, links and submit inputs of an example whose label is in the set: [{ tag, label }]. */
export function vagueLabels(html, vague) {
  const found = [];
  for (const m of html.matchAll(/(<(button|a)\b[^>]*>)([\s\S]*?)<\/\2>|<input\b[^>]*>/g)) {
    const [whole, open, tag = "input", content] = m;
    if (tag === "input" && !/\stype="(submit|button|reset)"/.test(whole)) continue;
    const label = plain(tag === "input" ? attr(whole, "value") ?? "" : attr(open, "aria-label") ?? content);
    if (vague.has(label)) found.push({ tag, label });
  }
  return found;
}

// What is wrong with a component's manual checks (registry field `tested`), one message per problem.
const newer = (a, b) => { const [x, y] = [a, b].map(v => v.split(".").map(Number)); const i = x.findIndex((n, j) => n !== y[j]); return i >= 0 && x[i] > y[i]; };
export function testedProblems(el, version, today = new Date().toISOString().slice(0, 10)) {
  if (el.kind !== "component") return ["only components have the field tested"];
  if (!Array.isArray(el.tested)) return ["tested is a list of checks"];
  return el.tested.flatMap((t, i) => {
    const at = `tested[${i}]`;
    if (!t || typeof t !== "object" || Array.isArray(t)) return [`${at} is an object: { at, version, with, browser, result, note? }`];
    const out = Object.keys(t).filter(k => !["at", "version", "with", "browser", "result", "note"].includes(k)).map(k => `${at}: unknown field "${k}"`);
    const date = new Date(`${t.at}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.at) || isNaN(date) || date.toISOString().slice(0, 10) !== t.at || t.at > today) out.push(`${at}: at is the day of the check, like 2026-12-22, not in the future`);
    if (!/^\d+\.\d+\.\d+$/.test(t.version) || newer(t.version, version)) out.push(`${at}: version is the joinery version that was checked, at most ${version}`);
    for (const k of ["with", "browser"]) if (typeof t[k] !== "string" || !t[k].trim()) out.push(`${at}: ${k} is missing`);
    if (!["pass", "problem"].includes(t.result)) out.push(`${at}: result is "pass" or "problem"`);
    if (t.result === "problem" && !/#\d+/.test(t.note ?? "")) out.push(`${at}: a problem names its issue in the note (#123)`);
    return out;
  });
}
