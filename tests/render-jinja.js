// Runs tests/render_jinja.py: renderJinja() renders every registry example ({ component: { example: html } }),
// renderJinjaList(items) renders [{ name, props, text?, child? }] in one Python run.
// renderJinjaSources(list) renders whole templates.
// Needs Python 3 with Jinja2 (pip install ./packages/python); JOINERY_PYTHON picks the interpreter.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const python = () => process.env.JOINERY_PYTHON ?? "python3";
const script = fileURLToPath(new URL("./render_jinja.py", import.meta.url));
const options = { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 };

export const renderJinja = () => JSON.parse(execFileSync(python(), [script], options));
export const renderJinjaList = items => JSON.parse(execFileSync(python(), [script, "--stdin"], { ...options, input: JSON.stringify(items) }));
export const renderJinjaSources = list => JSON.parse(execFileSync(python(), [script, "--sources"], { ...options, input: JSON.stringify(list) }));
