// Classic blocking script in <head>: applies the color mode and theme before the first paint.
// A preview opened with ?theme=&scheme= (the theme comparison) shows exactly that look and ignores
// the stored choice; every other page uses the choice stored by the theme switch.
(function () {
  var root = document.documentElement;
  root.classList.add("js"); // controls that need script are only shown with it (site.css)
  var NAME = /^[a-z][a-z0-9-]{0,31}$/;
  var apply = function (v) {
    if (!v || typeof v !== "object") return;
    if (v.scheme === "light" || v.scheme === "dark") root.dataset.scheme = v.scheme; else delete root.dataset.scheme;
    if (typeof v.theme === "string" && NAME.test(v.theme) && v.theme !== "plain") root.dataset.theme = v.theme; else delete root.dataset.theme;
  };
  // Compact or not is a choice of its own; the previews follow it too, also in the theme comparison.
  var dense = function (v) { if (v === "compact") root.dataset.density = v; else delete root.dataset.density; };
  try { dense(localStorage.getItem("joinery-docs-density")); } catch (e) { /* storage blocked */ }
  addEventListener("storage", function (event) { if (event.key === "joinery-docs-density") dense(event.newValue); });
  var query = new URLSearchParams(location.search);
  if (query.has("theme") || query.has("scheme")) {
    root.dataset.fixedLook = "";
    apply({ theme: query.get("theme"), scheme: query.get("scheme") });
    return;
  }
  try { apply(JSON.parse(localStorage.getItem("joinery-theme"))); } catch (e) { /* storage blocked */ }
  // Previews follow the switch on the page around them: the storage event reaches every other page.
  addEventListener("storage", function (event) {
    if (event.key !== "joinery-theme") return;
    try { apply(JSON.parse(event.newValue)); } catch (e) { /* ignore */ }
  });
})();
