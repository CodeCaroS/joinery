// Custom themes from one accent color.
//
//   npm run theme -- new <name> --accent "#e63946" [--marker "#ffd6a8"] [--font "Inter, system-ui, sans-serif"] [--corners sharp|slight|round]
//                   [--label <text>] [--description <text>] [--force]
//     writes tokens/themes/<name>.json; `npm run build` then adds it to tokens.css, the ThemeSwitch and the docs.
//   npm run theme -- css <name>                      prints the CSS block of a theme in tokens/themes/
//   npm run theme -- css --accent "#e63946" [...]    prints the CSS block of a theme made on the spot,
//     for apps that load joinery's CSS from npm or PyPI and add their own theme after it.
import { existsSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { createTheme, themeCss, contrastFailures, COLOR_NAMES } from "../packages/core/behaviors/create-theme.js";
import { loadThemes } from "./tokens-lib.mjs";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { accent: { type: "string" }, marker: { type: "string" }, font: { type: "string" }, corners: { type: "string" }, label: { type: "string" },
    description: { type: "string" }, force: { type: "boolean" } },
});
const [command, name] = positionals;
const fail = message => { console.error(`theme: ${message}`); process.exit(1); };
const make = n => createTheme({ name: n, accent: values.accent, marker: values.marker, font: values.font, corners: values.corners, label: values.label,
  description: values.description ?? `Made with npm run theme from the accent ${values.accent}.` });

if (command === "new") {
  if (!name) fail("give the theme a name: npm run theme -- new <name> --accent <#rrggbb>");
  if (!values.accent) fail("--accent <#rrggbb> is required");
  const file = new URL(`../tokens/themes/${name}.json`, import.meta.url);
  if (existsSync(file) && !values.force) fail(`tokens/themes/${name}.json exists; add --force to replace it`);
  const theme = make(name);
  for (const i of [0, 1]) {
    const failures = contrastFailures(Object.fromEntries(COLOR_NAMES.map(k => [k, theme.colors[k][i]])));
    if (failures.length) fail(`could not reach the contrast targets: ${JSON.stringify(failures)}`);
  }
  writeFileSync(file, JSON.stringify(theme, null, 2) + "\n");
  console.log(`wrote tokens/themes/${name}.json. Run npm run build to add it to tokens.css, the ThemeSwitch and the docs;\nadjust single colors in the file if you like: the build checks contrast again.`);
} else if (command === "css") {
  if (values.accent) process.stdout.write(themeCss(make(name ?? "custom")));
  else {
    const theme = loadThemes().find(t => t.name === name);
    if (!theme) fail(`no theme "${name}" in tokens/themes/`);
    process.stdout.write(themeCss(theme));
  }
} else fail('use "new" or "css" (see the comment at the top of scripts/theme.mjs)');
