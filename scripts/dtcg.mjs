// Turns tokens/tokens.json plus one theme and scheme into a Design Tokens Format Module 2025.10 file
// (https://www.designtokens.org/TR/2025.10/format/), for tools such as Style Dictionary, Terrazzo or a
// Figma variables import. Every token takes its $type from itself or its group in tokens.json; a token
// without one, or whose value the format cannot express (icon-size is in em), is left out and listed.
// Used by build-docs (packages/core/design/<theme>/<scheme>.tokens.json) and tests/dtcg.test.js.
import { CORNERS, tintShadow } from "../packages/core/behaviors/create-theme.js";

export const SPEC = "https://www.designtokens.org/TR/2025.10/format/";
export const TYPES = ["color", "dimension", "fontFamily", "fontWeight", "duration", "cubicBezier", "number", "shadow"];

const num = s => {
  const n = Number(s);
  if (String(s).trim() === "" || !Number.isFinite(n)) throw new Error(`not a number: ${s}`);
  return n;
};

/** "#rgb", "#rrggbb" or "#rrggbbaa" -> a 2025.10 color value in sRGB. */
export function color(hex) {
  let h = String(hex).trim().toLowerCase();
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(h)) throw new Error(`not a hex color: ${hex}`);
  if (h.length === 4) h = "#" + [...h.slice(1)].map(c => c + c).join("");
  const byte = i => parseInt(h.slice(i, i + 2), 16);
  const round = x => Math.round(x * 10000) / 10000;
  const value = { colorSpace: "srgb", components: [1, 3, 5].map(i => round(byte(i) / 255)), hex: h.slice(0, 7) };
  if (h.length === 9) value.alpha = round(byte(7) / 255);
  return value;
}

/** The CSS value as tokens.json writes it -> the $value the given $type needs. Throws when it does not fit. */
export function convert(type, raw) {
  const s = String(raw).trim();
  switch (type) {
    case "color": return color(s);
    case "dimension": {
      const m = s.match(/^(-?\d*\.?\d+)(px|rem)$/);
      if (!m) throw new Error(`dimension needs px or rem: ${s}`);
      return { value: num(m[1]), unit: m[2] };
    }
    case "duration": {
      const m = s.match(/^(\d*\.?\d+)(ms|s)$/);
      if (!m) throw new Error(`duration needs ms or s: ${s}`);
      return { value: num(m[1]), unit: m[2] };
    }
    case "cubicBezier": {
      const m = s.match(/^cubic-bezier\(([^)]*)\)$/);
      const p = m ? m[1].split(",").map(num) : [];
      if (p.length !== 4 || p[0] < 0 || p[0] > 1 || p[2] < 0 || p[2] > 1) throw new Error(`cubicBezier needs four numbers, x in [0, 1]: ${s}`);
      return p;
    }
    case "fontFamily": return s.split(",").map(f => f.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    case "fontWeight": {
      const n = num(s);
      if (n < 1 || n > 1000) throw new Error(`fontWeight out of range: ${s}`);
      return n;
    }
    case "number": return num(s);
    case "shadow": {
      // "offsetX offsetY blur spread #color", one layer, lengths in px.
      const parts = s.split(/\s+/);
      if (parts.length !== 5) throw new Error(`shadow needs offsetX offsetY blur spread color: ${s}`);
      const [offsetX, offsetY, blur, spread] = parts.slice(0, 4).map(p => convert("dimension", p === "0" ? "0px" : p));
      if (blur.value < 0) throw new Error(`shadow blur cannot be negative: ${s}`);
      return { color: color(parts[4]), offsetX, offsetY, blur, spread };
    }
    default: throw new Error(`unknown $type: ${type}`);
  }
}

/**
 * @param {object} tree loadTokens()
 * @param {object} theme one entry of loadThemes()
 * @param {"light"|"dark"} scheme
 * @param {string} version package version
 * @returns {{ file: object, skipped: string[] }}
 */
export function dtcg(tree, theme, scheme, version) {
  const i = scheme === "dark" ? 1 : 0;
  const skipped = [];
  const out = {};
  for (const [group, entries] of Object.entries(tree)) {
    if (group.startsWith("$")) continue;
    const g = {};
    if (entries.$description) g.$description = entries.$description;
    for (const [key, raw] of Object.entries(entries)) {
      if (key.startsWith("$")) continue;
      const name = `${group}-${key}`;
      const type = (typeof raw === "object" && raw.$type) || entries.$type;
      let css;
      if (group === "color") css = theme.colors[key]?.[i];
      else if (group === "font" && key === "sans" && theme.font) css = theme.font;
      else if (group === "radius" && theme.corners && CORNERS[theme.corners][key]) css = CORNERS[theme.corners][key];
      else if (group === "shadow" && scheme === "light") css = tintShadow(typeof raw === "string" ? raw : raw.$value, theme.colors.ink?.[0]); // as themeCss does
      else css = typeof raw === "string" ? raw : raw.$value;
      if (!type || css === undefined || css === "transparent") { skipped.push(name); continue; }
      let value;
      try { value = convert(type, css); } catch { skipped.push(name); continue; }
      const token = { $type: type, $value: value };
      if (typeof raw === "object" && raw.$description) token.$description = raw.$description;
      token.$extensions = { "io.github.codecaros.joinery": { css: `var(--jn-${name})` } };
      g[key] = token;
    }
    if (Object.keys(g).some(k => !k.startsWith("$"))) out[group] = g;
  }
  const file = {
    $description: `joinery ${version}, theme "${theme.name}", ${scheme} scheme. Generated by scripts/build-docs.mjs from tokens/tokens.json and tokens/themes/${theme.file}; do not edit. Format: Design Tokens Format Module 2025.10, ${SPEC}${skipped.length ? `. Not expressible in the format, so left out: ${skipped.join(", ")}` : ""}.`,
    ...out,
  };
  return { file, skipped };
}

/** Problems with a file against the 2025.10 rules joinery relies on. An empty list means valid. */
export function problems(file) {
  const errs = [];
  const walk = (node, path, inherited) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("$")) continue;
      if (/[{}.]/.test(k)) errs.push(`${path}${k}: names may not contain { } or .`);
      if (!v || typeof v !== "object") { errs.push(`${path}${k}: must be a token or a group`); continue; }
      if ("$value" in v) {
        const type = v.$type ?? inherited;
        if (!TYPES.includes(type)) { errs.push(`${path}${k}: unknown or missing $type ${type}`); continue; }
        const val = v.$value;
        const ok = {
          color: () => val.colorSpace === "srgb" && Array.isArray(val.components) && val.components.length === 3
            && val.components.every(c => typeof c === "number" && c >= 0 && c <= 1)
            && (val.alpha === undefined || (val.alpha >= 0 && val.alpha <= 1))
            && (val.hex === undefined || /^#[0-9a-f]{6}$/.test(val.hex)),
          dimension: () => typeof val.value === "number" && ["px", "rem"].includes(val.unit),
          duration: () => typeof val.value === "number" && val.value >= 0 && ["ms", "s"].includes(val.unit),
          cubicBezier: () => Array.isArray(val) && val.length === 4 && val.every(n => typeof n === "number") && val[0] >= 0 && val[0] <= 1 && val[2] >= 0 && val[2] <= 1,
          fontFamily: () => typeof val === "string" || (Array.isArray(val) && val.length > 0 && val.every(f => typeof f === "string")),
          fontWeight: () => typeof val === "number" && val >= 1 && val <= 1000,
          number: () => typeof val === "number",
          shadow: () => val && typeof val === "object" && typeof val.color?.colorSpace === "string"
            && ["offsetX", "offsetY", "blur", "spread"].every(k => typeof val[k]?.value === "number" && ["px", "rem"].includes(val[k].unit))
            && val.blur.value >= 0,
        }[type]();
        if (!ok) errs.push(`${path}${k}: $value does not fit $type ${type}`);
      } else walk(v, `${path}${k}.`, v.$type ?? inherited);
    }
  };
  walk(file, "", file.$type);
  return errs;
}
