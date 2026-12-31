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

// A row of a table opens the page's Drawer, as the app would do it.
let fromRow = null;
document.addEventListener("joinery:open", event => {
  fromRow = document.querySelector("dialog.jn-drawer:not([open])");
  if (!fromRow) return;
  event.preventDefault();
  fromRow.joinery?.set("open", true);
});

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
  if (!(event.target instanceof HTMLDialogElement) || event.target === fromRow) return;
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

// Examples that show nothing until something happens (a skip link before the first Tab, a live region the
// app has not filled yet, a toast that is closed) get a line that says so and a button that makes it happen,
// so a preview, above all on a phone without Tab, is never an empty frame.
const DEMOS = [
  [".jn-skip", "Keyboard users see this link after their first Tab.", "Show the skip link", link => {
    link.focus();
    link.addEventListener("click", () => { note.textContent = "Jumped to the main content, past everything before it."; }, { once: true });
  }],
  [".jn-message:empty", "Empty until the app has something to say; a screen reader reads the text when it arrives.", "Show a message", box => {
    // Once: a second press would only repeat the same line. The info tone has no icon.
    if (box.textContent) return;
    box.append(Object.assign(document.createElement("span"), { className: "jn-message__text", textContent: "3 new videos since your last visit." }));
  }],
  [".jn-toast:empty", "Closed until the app shows it; it closes itself after a few seconds.", "Show the toast", toast => {
    toast.joinery?.set("message", "Saved to your library.");
    toast.joinery?.set("open", true);
  }],
];
for (const [selector, text, label, run] of DEMOS) {
  const target = document.querySelector(selector);
  if (!target) continue;
  const line = Object.assign(document.createElement("p"), { className: "preview-demo", textContent: `${text} ` });
  const show = Object.assign(document.createElement("button"), { type: "button", className: "jn-button jn-button--secondary jn-button--small" });
  show.append(Object.assign(document.createElement("span"), { className: "jn-button__label", textContent: label }));
  show.addEventListener("click", () => run(target));
  line.append(show);
  document.querySelector("main")?.append(line);
}
