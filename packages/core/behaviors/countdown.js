// The undo window. createCountdown(el, ms, onExpire) runs a timer that stops while the pointer is over el,
// while focus is inside it and while the page is hidden, and goes on with the time that was left. A message
// you are reading or about to act on never disappears under you (WCAG 2.2.1 Timing Adjustable).
// It also remembers where focus came from: returnFocus() sends it back there before the box goes, so a
// keyboard user who pressed Undo is not left at the page's start.
export const UNDO_DURATION = 6000;

export function createCountdown(el, ms = UNDO_DURATION, onExpire) {
  let left = ms, started = 0, timer = null, hovered = false, focused = false, done = false, origin = null;
  const run = () => {
    if (done || timer || hovered || focused || document.hidden) return;
    started = performance.now();
    timer = setTimeout(() => { done = true; timer = null; onExpire?.(); }, left);
  };
  const pause = () => {
    if (!timer) return;
    clearTimeout(timer); timer = null;
    left = Math.max(0, left - (performance.now() - started));
  };
  const on = {
    pointerenter: () => { hovered = true; pause(); },
    pointerleave: () => { hovered = false; run(); },
    focusin: event => { if (!el.contains(event.relatedTarget)) origin = event.relatedTarget; focused = true; pause(); },
    focusout: event => { if (!el.contains(event.relatedTarget)) { focused = false; run(); } },
  };
  const visibility = () => (document.hidden ? pause() : run());
  for (const [type, fn] of Object.entries(on)) el.addEventListener(type, fn);
  document.addEventListener("visibilitychange", visibility);
  run();
  return {
    returnFocus() {
      if (el.contains(document.activeElement) && origin?.isConnected) origin.focus();
    },
    stop() {
      done = true; clearTimeout(timer); timer = null;
      for (const [type, fn] of Object.entries(on)) el.removeEventListener(type, fn);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
