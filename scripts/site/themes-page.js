// Themes page: makes a theme from one accent color with the same function as `npm run theme`.
import { createTheme, themeCss, contrastFailures } from "./joinery/behaviors/create-theme.js";

const form = document.querySelector("[data-theme-maker]");
if (form) {
  const picker = form.querySelector("#accent");
  const hex = form.querySelector("#accent-hex");
  const status = document.querySelector("[data-maker-status]");
  const out = document.querySelector("#maker-css code");
  // A constructed sheet, not a <style> element: the CSP has no 'unsafe-inline'.
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const render = accent => {
    if (!/^#[0-9a-f]{6}$/i.test(accent)) { status.textContent = "Enter six hex digits, like #2f6f4f."; return; }
    const theme = createTheme({ name: "custom", accent });
    const failures = [0, 1].flatMap(i => contrastFailures(Object.fromEntries(Object.entries(theme.colors).map(([k, v]) => [k, v[i]]))));
    sheet.replaceSync(themeCss(theme, { selector: ".site-maker__look" }));
    out.textContent = themeCss(theme);
    status.textContent = failures.length
      ? `This accent fails ${failures.length} contrast checks: ${failures.map(f => `${f.fg} on ${f.bg} (${f.ratio}:1, needs ${f.min}:1)`).join("; ")}.`
      : `${accent}: every pair passes WCAG AA in light and dark.`;
    document.dispatchEvent(new CustomEvent("joinery:theme-css"));
  };
  picker.addEventListener("input", () => { hex.value = picker.value; render(picker.value); });
  hex.addEventListener("input", () => { if (/^#[0-9a-f]{6}$/i.test(hex.value)) picker.value = hex.value.toLowerCase(); render(hex.value); });
  form.addEventListener("submit", event => event.preventDefault());
  render(picker.value);
}
