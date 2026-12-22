import { useEffect, useRef } from "react";
import { createCountdown, onUndoKey, UNDO_DURATION, UNDO_KEYS } from "@codecaros/joinery-core/behaviors/countdown.js";
import { cx } from "./cx.js";

/**
 * Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
 * The region is always rendered (a live region must exist before it speaks); the box shows while open.
 * onUndo when Undo is pressed, onExpire when the window ends. The timer stops while hovered or focused.
 * Ctrl+Z or Command+Z undoes from anywhere while it is open (undoHint says so to screen readers). duration 0 has no
 * time limit: the box stays, with a button (dismissLabel) that calls onExpire.
 */
export function UndoToast({ open = false, message, undoLabel = "Undo", undoHint = "Control Z or Command Z undoes it.", dismissLabel = "Dismiss",
  duration = UNDO_DURATION, onUndo, onExpire, className, ...rest }) {
  const box = useRef(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const countdown = useRef(null);
  useEffect(() => {
    if (!open || !box.current) return;
    countdown.current = createCountdown(box.current, duration, () => expire.current?.());
    const offKey = onUndoKey(box.current, () => undo.current());
    return () => { offKey(); countdown.current?.stop(); };
  }, [open, duration]);
  const close = done => { countdown.current?.returnFocus(); countdown.current?.stop(); done?.(); };
  const undo = useRef(null);
  undo.current = () => close(onUndo);
  return (
    <div {...rest} className={cx("jn-toast", className)} role="status" data-duration={duration}>
      {open && (
        <div className="jn-toast__box" ref={box}>
          <p className="jn-toast__message">{message}<span className="jn-sr"> {undoHint}</span></p>
          <button type="button" className="jn-toast__undo" aria-keyshortcuts={UNDO_KEYS} onClick={() => undo.current()}>{undoLabel}</button>
          {duration === 0 && <button type="button" className="jn-toast__dismiss" onClick={() => close(onExpire)}>{dismissLabel}</button>}
        </div>
      )}
    </div>
  );
}
