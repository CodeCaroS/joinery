import { useEffect, useRef } from "react";
import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
import { cx } from "./cx.js";

/**
 * Toast: a short confirmation that needs no answer ("Copied", "Saved"). Like UndoToast without Undo:
 * the live region is always rendered, the box shows while open, and onExpire fires when the time is up.
 * The time stops while the pointer rests on it. duration 0 has no time limit:
 * the box stays, with a button (dismissLabel) that calls onExpire. Never for errors or anything the user must act on.
 */
export function Toast({ open = false, message, duration = 4000, dismissLabel = "Dismiss", onExpire, className, ...rest }) {
  const box = useRef(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const countdown = useRef(null);
  useEffect(() => {
    if (!open || !box.current) return;
    countdown.current = createCountdown(box.current, duration, () => expire.current?.());
    return () => countdown.current?.stop();
  }, [open, duration]);
  return (
    <div {...rest} className={cx("jn-toast", "jn-toast--plain", className)} role="status" data-duration={duration}>
      {open && <div className="jn-toast__box" ref={box}><p className="jn-toast__message">{message}</p>
        {duration === 0 && <button type="button" className="jn-toast__dismiss" onClick={() => { countdown.current?.returnFocus(); onExpire?.(); }}>{dismissLabel}</button>}</div>}
    </div>
  );
}
