// CodeBlock's highlighting: the JavaScript tokenizer and the Python one (Jinja) give the same tokens for
// the same code, in every language, including unclosed strings and comments, and non-ASCII text.
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { highlightLines, languageName } from "../packages/core/behaviors/highlight.js";
import { GRAMMARS } from "../packages/core/behaviors/highlight-grammars.js";

const SAMPLES = {
  php: `<?php\n#[Route('/x')]\n$x = "a\\"b"; // hi\n/* multi\nline */ function f(int $a): bool { return TRUE; } # c`,
  ts: "const x: number = 0x1F; // c\ninterface A { b: string }\n`tpl ${x}`\n/* open",
  tsx: `export function A({ b }) {\n  return <Button variant="primary" onClick={() => b(1)}>Save</Button>;\n}`,
  jsx: `const a = <a href="/x" />; const ok = a >= 1;`,
  js: "const café = 'ü'; ü = 1 // ünïcode\nlet s = \"unclosed",
  html: `<!DOCTYPE html><!-- c --><div class="jn-x" data-v='1' hidden>Don't &amp; <script>let a = 1;</script><style>.a{color:red}</style></div><!-- open`,
  vue: "<script setup>\nimport { A } from \"x\";\n</script>\n<template>\n<A :foo=\"1\" @click=\"go\">{{ msg }}</A>\n</template>",
  svelte: "<script>\n  let { a } = $props();\n</script>\n{#if a}<b>{a}</b>{/if}",
  css: ".a:hover, #b { color: #fff; --x: 2px; margin: -.5rem 1%; } @media (width < 40rem) { p { color: var(--x) !important } }",
  jinja: `{# c #}{% from "a.jinja" import B %}{{ B(x=1, y=none) }}<p class="a">x</p>`,
  sql: "SELECT * from t -- c\nWHERE a = 'it''s' and b IS NULL",
  python: "@dataclass\nclass A:\n    '''doc\n    more'''\n    x: int = 0b10  # c\n    def f(self): return f\"{self.x}\" if True else None",
  bash: "npm run theme -- new harbor --accent '#0b6e99' && echo \"$HOME ${X:-1}\" # done\nif [ -f a ]; then exit 1; fi",
  json: `{"a": 1.5e3, "b": [true, null, "x\\"y"]}`,
  yaml: "---\nname: joinery\non:\n  push: { branches: [main] }\nanchor: &a 12 # c\nref: *a",
};

const python = () => process.env.JOINERY_PYTHON ?? "python3";
const inPython = items => JSON.parse(execFileSync(python(), ["-c", `import json, sys
sys.path.insert(0, "packages/python/src")
from joinery.helpers import highlight_lines
print(json.dumps([highlight_lines(c, l) for l, c in json.load(sys.stdin)]))`], { input: JSON.stringify(items), encoding: "utf8" }));

describe("highlight", () => {
  test("every grammar has a sample", () => {
    expect(Object.keys(GRAMMARS).filter(g => g !== "jinja-expr" && !SAMPLES[g])).toEqual([]);
  });
  test("JavaScript and Python give the same tokens", () => {
    const items = [...Object.entries(SAMPLES), ["plain", "no <b>grammar</b>"], [null, "a\n\nb"]];
    expect(inPython(items)).toEqual(items.map(([l, c]) => highlightLines(c, l)));
  });
  test("aliases and unknown languages", () => {
    expect(languageName("TypeScript")).toBe("ts");
    expect(languageName("cobol")).toBe(null);
    expect(highlightLines("a <b>", "cobol")).toEqual([[{ t: "", s: "a <b>" }]]);
  });
  test("tokens put together give back the code", () => {
    for (const [l, c] of Object.entries(SAMPLES)) expect(highlightLines(c, l).map(line => line.map(t => t.s).join("")).join("\n")).toBe(c);
  });
  test("keywords, strings and comments are marked", () => {
    const flat = highlightLines("const a = 'x'; // c", "ts").flat();
    expect(flat).toEqual([{ t: "keyword", s: "const" }, { t: "", s: " a = " }, { t: "string", s: "'x'" }, { t: "", s: "; " }, { t: "comment", s: "// c" }]);
  });
});
