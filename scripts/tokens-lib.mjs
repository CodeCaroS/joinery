// Reads tokens/tokens.json and flattens it into a list of tokens.
// Shared by build-tokens, check-registry, build-docs and the tests.
import { readFileSync } from "node:fs";

export const PREFIX = "jn";
export const THEMES = ["plain", "blue"];

export function loadTokens(path = new URL("../tokens/tokens.json", import.meta.url)) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** @returns {{name:string, group:string, var:string, description:string, value?:string, themes?:Record<string,[string,string]>}[]} */
export function flatten(tree) {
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
        else token.themes = Object.fromEntries(THEMES.map(t => [t, raw[t]]));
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
