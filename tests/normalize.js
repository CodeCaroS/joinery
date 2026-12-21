// Brings HTML from React, Vue and Svelte into one canonical form, so the same component can be compared
// across frameworks. Only differences that don't change the DOM are removed: comments (hydration markers),
// attribute and class order, the case of attribute names, empty attributes on boolean attributes, spacing
// inside style values, and how characters are escaped (&#39; or &#x27; or ', > or &gt;).
const BOOLEAN = new Set(["open", "disabled", "hidden", "checked", "required", "multiple", "readonly", "selected"]);

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi,
  (_, hex, dec, name) => hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : NAMED[name.toLowerCase()]);
const escapeText = s => decode(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = s => escapeText(s).replace(/"/g, "&quot;");

export function normalize(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    // React's server renderer adds <link rel="preload" as="image"> for every eager <img>, a hint for the
    // page's head that the client never renders; the other renderers don't.
    .replace(/<link (?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*\/?>/g, "")
    .replace(/<([a-z][a-z0-9-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g, (_, tag, attrs) => {
      const list = [...attrs.matchAll(/([^\s=>/]+)(?:="([^"]*)")?/g)].map(([, raw, value = ""]) => {
        const name = raw.toLowerCase();
        value = escapeAttr(value);
        if (name === "class") value = value.split(/\s+/).filter(Boolean).sort().join(" ");
        if (name === "style") value = value.split(";").map(s => s.trim().replace(/\s*:\s*/, ":")).filter(Boolean).join(";");
        return BOOLEAN.has(name) && (value === "" || value === name) ? name : `${name}="${value}"`;
      });
      list.sort();
      return `<${tag}${list.length ? " " + list.join(" ") : ""}>`;
    })
    .replace(/(<(?:[^>"]|"[^"]*")*>)|([^<]+)/g, (_, tag, text) => tag ?? escapeText(text))
    // Whitespace between tags is dropped. Almost every joinery part is a flex or grid box, where such
    // whitespace renders nothing, and the renderers differ in it only there (checked for #170: a stricter
    // rule flagged 24 examples, none with a visible space).
    .replace(/>\s+</g, "><")
    .trim();
}
