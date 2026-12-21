import { useEffect, useRef } from "react";
import { createCountdown } from "@codecaros/joinery-core/behaviors/countdown.js";
import { cx } from "./cx.js";

function Item({ toast, shown, duration, onExpire }) {
  const box = useRef(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  useEffect(() => {
    if (!shown || !box.current) return;
    const countdown = createCountdown(box.current, duration, () => expire.current?.(toast.id));
    return () => countdown.stop();
  }, [shown, duration, toast.id]);
  return (
    <div ref={box} className="jn-toast__box" data-id={toast.id} hidden={!shown}>
      <p className="jn-toast__message">{toast.message}</p>
    </div>
  );
}

/**
 * Toast stack: several short confirmations at once. toasts is the app's list [{ id, message }], oldest first;
 * the first max (3) show, the rest wait hidden and appear as earlier ones go. Each runs its own countdown
 * (paused under the pointer or focus) and calls onExpire(id); the app then takes it out of the list. One
 * live region announces each toast once, when it appears. Never for errors.
 */
export function ToastStack({ toasts = [], max = 3, duration = 4000, onExpire, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-toast", "jn-toast--plain", "jn-toasts", className)} role="status" aria-atomic="false" aria-relevant="additions"
      data-duration={duration} data-max={max}>
      {toasts.map((t, i) => <Item key={t.id} toast={t} shown={i < max} duration={duration} onExpire={onExpire} />)}
    </div>
  );
}
