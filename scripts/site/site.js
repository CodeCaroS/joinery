// Every page of the docs site: the framework switch for code, copy buttons, the density switch, links to closed sections.
// The index has its own script (index.js).
const fwKey = "joinery-docs-framework";

// Copy buttons copy the code block they belong to (enhance.js reads data-value on click).
const fillCopy = () => {
  for (const button of document.querySelectorAll("[data-copy-from]")) {
    button.dataset.value = document.getElementById(button.dataset.copyFrom)?.textContent ?? "";
  }
};
fillCopy();

// Color swatches: set through the CSSOM, which the CSP allows (a style attribute it doesn't).
for (const swatch of document.querySelectorAll("[data-swatch]")) swatch.style.setProperty("background", swatch.dataset.swatch);
document.addEventListener("joinery:theme-css", fillCopy);

// Density: sets data-density on this page; the previews follow through the storage event (boot.js).
const densitySwitch = document.querySelector("[data-density-switch]");
if (densitySwitch) {
  const root = document.documentElement;
  const show = () => { for (const o of densitySwitch.children) o.setAttribute("aria-pressed", String(o.dataset.value === (root.dataset.density ?? "default"))); };
  show();
  addEventListener("storage", show); // chosen in another tab: boot.js has set the attribute by now
  densitySwitch.addEventListener("click", event => {
    const o = event.target.closest(".jn-segmented__option");
    if (!o) return;
    if (o.dataset.value === "compact") root.dataset.density = "compact"; else delete root.dataset.density;
    show();
    try { localStorage.setItem("joinery-docs-density", o.dataset.value); } catch { /* not remembered */ }
  });
}

// One framework switch per page, remembered for the whole site.
const fwSwitch = document.querySelector("[data-fw-switch]");
if (fwSwitch) {
  const showFw = fw => {
    for (const o of fwSwitch.querySelectorAll(".jn-segmented__option")) o.setAttribute("aria-pressed", String(o.dataset.value === fw));
    for (const p of document.querySelectorAll(".site-code__panel")) p.hidden = p.dataset.fw !== fw;
    // The code sits behind "Show code": its summary names the framework shown, so a switch is visible while closed.
    const label = fwSwitch.querySelector(`[data-value="${CSS.escape(fw)}"]`)?.textContent ?? fw;
    for (const n of document.querySelectorAll("[data-fw-name]")) n.textContent = `(${label})`;
  };
  let saved = "html";
  try { saved = localStorage.getItem(fwKey) ?? "html"; } catch { /* not remembered */ }
  if (fwSwitch.querySelector(`[data-value="${CSS.escape(saved)}"]`)) showFw(saved);
  fwSwitch.addEventListener("click", event => {
    const o = event.target.closest(".jn-segmented__option");
    if (!o) return;
    showFw(o.dataset.value);
    try { localStorage.setItem(fwKey, o.dataset.value); } catch { /* not remembered */ }
  });
}

// The reference sections of an element page are closed: a link to one opens it. The previews above grow while
// they load, so the target is brought back into place until the reader takes over.
let follow;
const openTarget = () => {
  follow?.();
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  const part = target.closest("details");
  if (part) part.open = true;
  target.scrollIntoView();
  const body = target.closest(".site-body");
  if (!body) return;
  const stop = new AbortController();
  const sizes = new ResizeObserver(() => target.scrollIntoView());
  follow = () => { sizes.disconnect(); stop.abort(); };
  if (part) sizes.observe(part); // the section itself grows while it opens
  for (const frame of body.querySelectorAll(".site-frame")) sizes.observe(frame);
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(type, () => follow(), { signal: stop.signal, passive: true });
};
openTarget();
addEventListener("hashchange", openTarget);
// The same link a second time changes no hash, but the section may have been closed since.
document.querySelector(".site-toc")?.addEventListener("click", event => {
  if (event.target.closest("a")?.hash === location.hash) openTarget();
});
