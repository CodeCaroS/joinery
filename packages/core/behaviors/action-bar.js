// ActionBar: tells what it sticks in (its Dialog, else the page) how much room it takes, as --jn-action-room, so
// a focused field scrolls to above it (WCAG 2.4.11) and toasts rise above it, also when its buttons wrap to two
// rows. The part of the padding that is there for the home indicator is not counted. Until this runs, and
// without a script, the CSS reserves one row of buttons. Returns a function that stops it.
export function watchActionBar(el) {
  if (!el || typeof ResizeObserver === "undefined") return () => {};
  const target = el.closest(".jn-dialog") ?? el.ownerDocument.documentElement;
  const observer = new ResizeObserver(() => {
    const { paddingBlockStart, paddingBlockEnd } = getComputedStyle(el);
    const height = el.getBoundingClientRect().height - Math.max(0, parseFloat(paddingBlockEnd) - parseFloat(paddingBlockStart));
    if (height > 0) target.style.setProperty("--jn-action-room", `${Math.ceil(height)}px`);
    else target.style.removeProperty("--jn-action-room"); // hidden, or its Dialog is closed
  });
  observer.observe(el);
  return () => { observer.disconnect(); target.style.removeProperty("--jn-action-room"); };
}
