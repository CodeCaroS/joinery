// Field actions inside a TextField or PasswordField frame.

/** Empties an input the way typing would: the framework's binding and any form code hear an input event.
    The native setter is used because React tracks the value property and ignores a plain assignment. */
export function clearInput(input) {
  if (!input) return;
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")?.set;
  if (setter) setter.call(input, ""); else input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.focus();
}

/** Calls fn after the form around a control was reset, once its text is back. Returns a function that stops it. */
export function onReset(control, fn) {
  const reset = event => {
    if (control.form === event.target) setTimeout(() => { if (!event.defaultPrevented && control.isConnected) fn(); });
  };
  const doc = control.ownerDocument;
  doc.addEventListener("reset", reset);
  return () => doc.removeEventListener("reset", reset);
}

/** "Clear {label}" -> "Clear Search". */
export const fieldActionName = (template, label) => String(template).replaceAll("{label}", label);

/** The texts of PasswordField's toggle and status; pass any of them to override. */
export const PASSWORD_TEXTS = {
  show: "Show", hide: "Hide", showName: "Show password", hideName: "Hide password",
  shown: "Your password is visible", hidden: "Your password is hidden",
};
