// When a control goes away while it has the focus, the browser drops the focus to the page and the next Tab
// starts at its top. The helpers here put it back where a person expects it.

const lost = doc => !doc.activeElement || doc.activeElement === doc.body;

/**
 * Watches root for a control that disappears (is removed or gets `hidden`) while it has the focus, and moves
 * the focus to what next(control, place) returns. note(control) may remember where the control was, read while
 * it is still there. Nothing happens when the focus already went somewhere else. Returns a function that stops it.
 */
export function keepFocus(root, { note = () => undefined, next }) {
  if (!root || typeof MutationObserver === "undefined") return () => {};
  const doc = root.ownerDocument;
  let last = null, place;
  const remember = event => { last = event.target; place = note(last); };
  // Some browsers also report a removed control as left. It is gone a moment later, so only then is it clear.
  const forget = event => queueMicrotask(() => { if (last === event.target && last.isConnected && !last.closest("[hidden]")) last = null; });
  const observer = new MutationObserver(() => {
    if (!last || (last.isConnected && !last.closest("[hidden]"))) return;
    const gone = last;
    last = null; // before the focus moves: that is remembered anew
    if (lost(doc) || doc.activeElement === gone) next(gone, place)?.focus();
  });
  root.addEventListener("focusin", remember);
  root.addEventListener("focusout", forget);
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  return () => { observer.disconnect(); root.removeEventListener("focusin", remember); root.removeEventListener("focusout", forget); };
}

const openers = new WeakMap();

/** showModal(), remembering what had the focus. */
export function openDialog(dialog) {
  openers.set(dialog, dialog.ownerDocument.activeElement);
  dialog.showModal();
}

/**
 * For a dialog the app takes out of the page while it is open: closes it and gives the focus back to what
 * opened it. The app did this itself, so it hears no close event.
 */
export function leaveDialog(dialog) {
  if (!dialog?.open) return;
  const quiet = event => {
    if (event.target !== dialog) return; // a dialog inside this one
    event.stopImmediatePropagation();
    dialog.removeEventListener("close", quiet, true);
  };
  dialog.addEventListener("close", quiet, true);
  dialog.close();
  if (lost(dialog.ownerDocument)) openers.get(dialog)?.focus?.();
}
