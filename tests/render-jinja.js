// Runs tests/render_jinja.py once and returns { component: { example: html } }.
// Needs Python 3 with Jinja2 (pip install ./packages/python); JOINERY_PYTHON picks the interpreter.
import { execFileSync } from "node:child_process";

export function renderJinja() {
  const python = process.env.JOINERY_PYTHON ?? "python3";
  const script = new URL("./render_jinja.py", import.meta.url).pathname;
  return JSON.parse(execFileSync(python, [script], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }));
}
