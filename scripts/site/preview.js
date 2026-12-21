// Inside a preview iframe: tells the frame its height, so the page around it never scrolls twice.
const frame = window.frameElement;
if (frame) {
  // The height of everything, including parts that float out of the flow (a Combobox's list, a Menu,
  // a Tooltip): those don't resize the body, so the frame also refits when anything opens or closes.
  const height = () => Math.ceil(Math.max(document.body.scrollHeight,
    ...[...document.body.querySelectorAll("*")].map(el => el.getBoundingClientRect().bottom + window.scrollY)));
  let pending = 0;
  const fit = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      frame.style.height = "auto";
      frame.style.height = `${height()}px`;
    });
  };
  new ResizeObserver(fit).observe(document.body);
  new MutationObserver(fit).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "open", "class", "aria-expanded"] });
  fit();
}

// Example links point at an app's own pages (/library, ?page=4), which don't exist on the docs site. A click
// stays in the preview and says where the link would lead, instead of ending on a 404 page.
const note = document.createElement("p");
note.className = "preview-note";
note.setAttribute("role", "status");
document.body.append(note);
const stay = event => {
  const link = event.target.closest?.("a[href]");
  if (!link || link.getAttribute("href").startsWith("#") || event.defaultPrevented) return;
  event.preventDefault();
  note.textContent = `In an app, this link leads to ${link.getAttribute("href")}.`;
};
document.addEventListener("click", stay);
document.addEventListener("auxclick", stay); // the middle button would open the missing page in a new tab

// A dialog shown in place (Dialog, CommandMenu, Drawer, ConfirmDialog...) closes when it is used, as in an app:
// running a command, confirming, cancelling. In a preview that would leave an empty frame, so the preview
// says what happened and offers to show it again.
const again = document.createElement("p");
again.className = "preview-again";
again.hidden = true;
const button = Object.assign(document.createElement("button"), { type: "button", className: "jn-button jn-button--secondary jn-button--small" });
button.append(Object.assign(document.createElement("span"), { className: "jn-button__label", textContent: "Show it again" }));
again.append(button);
document.body.append(again);
let closed = null;
document.addEventListener("close", event => {
  if (!(event.target instanceof HTMLDialogElement)) return;
  closed = event.target;
  again.hidden = false;
  if (!note.textContent) note.textContent = "Closed, as it would in an app.";
}, true);
for (const [type, text] of [["run", d => `In an app, this runs the command "${d}".`], ["confirm", () => "In an app, this confirms."], ["cancel", () => "Cancelled."]]) {
  document.addEventListener(`joinery:${type}`, event => { note.textContent = text(event.detail); });
}
button.addEventListener("click", () => {
  if (!closed) return;
  const input = closed.querySelector("input");
  if (input) { input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true })); }
  closed.show();
  again.hidden = true;
  note.textContent = "";
  (input ?? closed).focus();
});
