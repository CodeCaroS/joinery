// Instant theme switch: every transition is switched off for the frame in which the theme changes,
// so all colors change together instead of fading at different speeds. Turned back on two frames later.
// setTheme(root, { theme: "blue", scheme: "dark" }); an empty string or "plain"/"system" removes the attribute.
const OFF = "*, *::before, *::after { transition: none !important; }";
const DEFAULT = { theme: "plain", scheme: "" };

export function setTheme(root = document.documentElement, values = {}) {
  const doc = root.ownerDocument;
  const style = doc.createElement("style");
  style.textContent = OFF;
  doc.head.append(style);
  for (const [key, value] of Object.entries(values)) {
    if (!(key in DEFAULT)) throw new Error(`setTheme: unknown key "${key}" (use theme or scheme)`);
    if (value && value !== DEFAULT[key] && value !== "system") root.dataset[key] = value;
    else delete root.dataset[key];
  }
  doc.defaultView.getComputedStyle(root).color; // apply the new colors while transitions are off
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { style.remove(); resolve(); })));
}
