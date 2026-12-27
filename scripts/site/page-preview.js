// A whole example page: its links and forms lead to the other example pages; anywhere else, a line says where
// they would lead in an app.
const note = Object.assign(document.createElement("p"), { className: "preview-note preview-note--page" });
note.setAttribute("role", "status");
document.body.append(note);
let timer;
const go = (event, to) => {
  if (!to || to.startsWith("#")) return;
  event.preventDefault();
  if (/^[\w-]+\.html/.test(to)) {
    const url = new URL(to, location.href);
    if ("fixedLook" in document.documentElement.dataset) url.search = location.search; // stay in the theme shown
    location.href = url;
    return;
  }
  note.textContent = `In an app, this leads to ${to}.`;
  clearTimeout(timer);
  timer = setTimeout(() => { note.textContent = ""; }, 6000);
};
const follow = event => go(event, event.target.closest?.("a[href]")?.getAttribute("href"));
document.addEventListener("click", follow);
document.addEventListener("auxclick", follow);
document.addEventListener("submit", event => go(event, event.target.getAttribute("action")));

// Opening a dialog is the app's own line of code; here the button that names what the dialog confirms does it.
const dialog = document.querySelector("main dialog.jn-confirm");
const confirms = dialog?.querySelector(".jn-button--danger")?.textContent;
for (const button of confirms ? document.querySelectorAll("main .jn-button--danger") : []) {
  if (!dialog.contains(button) && button.textContent === confirms) button.addEventListener("click", () => dialog.joinery?.set("open", true));
}
