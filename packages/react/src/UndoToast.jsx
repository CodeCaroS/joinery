import { useEffect, useRef } from "react";
import { createCountdown, UNDO_DURATION } from "@codecaros/joinery-core/behaviors/countdown.js";
import { cx } from "./cx.js";

/**
 * Undo toast: the action has already happened; this says what and offers to take it back for a few seconds.
 * The region is always rendered (a live region must exist before it speaks); the box shows while open.
 * onUndo when Undo is pressed, onExpire when the window ends. The timer stops while hovered or focused.
 */
export function UndoToast({ open = false, message, undoLabel = "Undo", duration = UNDO_DURATION, onUndo, onExpire, className, ...rest }) {
  const box = useRef(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const countdown = useRef(null);
  useEffect(() => {
    if (!open || !box.current) return;
    countdown.current = createCountdown(box.current, duration, () => expire.current?.());
    return () => countdown.current?.stop();
  }, [open, duration]);
  const undo = () => { countdown.current?.returnFocus(); countdown.current?.stop(); onUndo?.(); };
  return (
    <div {...rest} className={cx("jn-toast", className)} role="status" data-duration={duration}>
      {open && (
        <div className="jn-toast__box" ref={box}>
          <p className="jn-toast__message">{message}</p>
          <button type="button" className="jn-toast__undo" onClick={undo}>{undoLabel}</button>
        </div>
      )}
    </div>
  );
}
