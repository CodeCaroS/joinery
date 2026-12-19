import { useEffect, useRef } from "react";
import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
import { cx } from "./cx.js";

/**
 * Toast: a short confirmation that needs no answer ("Copied", "Saved"). Like UndoToast without Undo:
 * the live region is always rendered, the box shows while open, and onExpire fires when the time is up.
 * The time stops while the pointer rests on it. Never for errors or anything the user must act on.
 */
export function Toast({ open = false, message, duration = 4000, onExpire, className, ...rest }) {
  const box = useRef(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  useEffect(() => {
    if (!open || !box.current) return;
    const countdown = createCountdown(box.current, duration, () => expire.current?.());
    return () => countdown.stop();
  }, [open, duration]);
  return (
    <div {...rest} className={cx("jn-toast", "jn-toast--plain", className)} role="status" data-duration={duration}>
      {open && <div className="jn-toast__box" ref={box}><p className="jn-toast__message">{message}</p></div>}
    </div>
  );
}
