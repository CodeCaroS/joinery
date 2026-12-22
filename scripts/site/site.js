// The docs site: search and kind filter on the index, the framework switch for code, copy buttons.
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

// Index: filter by words, by kind and by component group (several groups at once; none means all); the count
// is announced and the choice is kept in the URL (?q=…&kind=…&group=forms,charts), so it can be linked.
const form = document.querySelector("[data-filter]");
if (form) {
  const input = form.querySelector("input[type=search]");
  const kinds = form.querySelector("[data-kind-filter]");
  const count = form.querySelector("[data-count]");
  const groupFilter = form.querySelector("[data-group-filter]");
  const groupChips = [...(groupFilter?.querySelectorAll(".jn-chip") ?? [])];
  const empty = document.querySelector("[data-empty]");
  const params = new URLSearchParams(location.search);
  let kind = ["foundation", "component", "pattern"].includes(params.get("kind")) ? params.get("kind") : "";
  input.value = params.get("q") ?? "";
  const known = new Set(groupChips.map(c => c.dataset.value));
  let groups = new Set((params.get("group") ?? "").split(",").filter(g => known.has(g)));
  let said;
  const run = () => {
    // Groups only sort components: with foundations or patterns alone they are ignored (also from the URL).
    if (kind === "foundation" || kind === "pattern") groups.clear();
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const group of document.querySelectorAll(".site-group")) {
      let inGroup = 0;
      for (const item of group.querySelectorAll("[data-search]")) {
        // A chosen group shows only components of that group; foundations and patterns have no group.
        const inGroups = !groups.size || groups.has(item.dataset.group);
        const hit = (!kind || group.dataset.kind === kind) && inGroups && words.every(w => item.dataset.search.includes(w));
        item.hidden = !hit;
        if (hit) inGroup++;
      }
      group.hidden = inGroup === 0;
      shown += inGroup;
      // A group heading of components (Forms, Charts...) goes with its last shown item.
      for (const sub of group.querySelectorAll(".site-subgroup")) sub.hidden = !sub.querySelector("[data-search]:not([hidden])");
    }
    for (const o of kinds.querySelectorAll(".jn-segmented__option")) o.setAttribute("aria-pressed", String(o.dataset.value === kind));
    for (const c of groupChips) c.setAttribute("aria-pressed", String(groups.has(c.dataset.value)));
    if (groupFilter) groupFilter.hidden = kind === "foundation" || kind === "pattern";
    // The count is a status: it is said once typing pauses, not on every key.
    const countText = `${shown} ${groups.size ? (shown === 1 ? "component" : "components") : (shown === 1 ? "element" : "elements")}`;
    clearTimeout(said);
    said = setTimeout(() => { count.textContent = countText; }, count.textContent ? 500 : 0);
    empty.hidden = shown > 0;
    const url = new URL(location.href);
    for (const [k, v] of [["q", input.value], ["kind", kind], ["group", [...groups].join(",")]]) v ? url.searchParams.set(k, v) : url.searchParams.delete(k);
    history.replaceState(null, "", url);
  };
  form.addEventListener("submit", event => event.preventDefault());
  input.addEventListener("input", run);
  kinds.addEventListener("click", event => {
    const o = event.target.closest(".jn-segmented__option");
    if (o) { kind = o.dataset.value; run(); }
  });
  // The chips toggle themselves (enhance.js, FilterChips) and report the chosen groups.
  groupFilter?.addEventListener("joinery:change", event => { groups = new Set(event.detail); run(); });
  run();
}
