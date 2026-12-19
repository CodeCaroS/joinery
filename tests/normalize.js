// Brings HTML from React, Vue and Svelte into one canonical form, so the same component can be compared
// across frameworks. Only differences that don't change the DOM are removed: comments (hydration markers),
// attribute and class order, the case of attribute names, empty attributes on boolean attributes, and spacing
// inside style values.
const BOOLEAN = new Set(["open", "disabled", "hidden", "checked", "required", "multiple", "readonly", "selected"]);

export function normalize(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<([a-z][a-z0-9-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g, (_, tag, attrs) => {
      const list = [...attrs.matchAll(/([^\s=>/]+)(?:="([^"]*)")?/g)].map(([, raw, value = ""]) => {
        const name = raw.toLowerCase();
        if (name === "class") value = value.split(/\s+/).filter(Boolean).sort().join(" ");
        if (name === "style") value = value.split(";").map(s => s.trim().replace(/\s*:\s*/, ":")).filter(Boolean).join(";");
        return BOOLEAN.has(name) && (value === "" || value === name) ? name : `${name}="${value}"`;
      });
      list.sort();
      return `<${tag}${list.length ? " " + list.join(" ") : ""}>`;
    })
    .replace(/>\s+</g, "><")
    .trim();
}
