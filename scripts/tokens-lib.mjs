// Reads tokens/tokens.json and flattens it into a list of tokens.
// Shared by build-tokens, check-registry, build-docs and the tests.
import { readFileSync, readdirSync } from "node:fs";
import { withCodeColors } from "../packages/core/behaviors/create-theme.js";

export const PREFIX = "jn";
const THEME_DIR = new URL("../tokens/themes/", import.meta.url);

/** Every theme in tokens/themes/*.json: plain first (the default), then by name; missing code colors derived. */
export function loadThemes(dir = THEME_DIR) {
  return readdirSync(dir).filter(f => f.endsWith(".json"))
    .map(f => ({ file: f, ...JSON.parse(readFileSync(new URL(f, dir), "utf8")) }))
    .map(t => (t.colors ? withCodeColors(t) : t))
    .sort((a, b) => (a.name === "plain" ? -1 : b.name === "plain" ? 1 : a.name.localeCompare(b.name)));
}
export const THEMES = loadThemes().map(t => t.name);

export function loadTokens(path = new URL("../tokens/tokens.json", import.meta.url)) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** @returns {{name:string, group:string, var:string, description:string, value?:string, themes?:Record<string,[string,string]>}[]} */
export function flatten(tree, themes = loadThemes()) {
  const out = [];
  for (const [group, entries] of Object.entries(tree)) {
    if (group.startsWith("$")) continue;
    for (const [key, raw] of Object.entries(entries)) {
      if (key.startsWith("$")) continue;
      const name = `${group}-${key}`;
      const token = { name, group, var: `--${PREFIX}-${name}`, description: "" };
      if (typeof raw === "string") token.value = raw;
      else {
        token.description = raw.$description ?? "";
        if (raw.$value !== undefined) token.value = raw.$value;
        else if (group === "color") token.themes = Object.fromEntries(themes.map(t => [t.name, t.colors[key]]));
      }
      out.push(token);
    }
  }
  return out;
}

export function groupDescriptions(tree) {
  return Object.fromEntries(Object.entries(tree).filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => [k, v.$description ?? ""]));
}
