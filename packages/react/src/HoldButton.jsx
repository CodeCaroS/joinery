import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createHold, HOLD_KEYS, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
import { cx } from "./cx.js";

/** Hold-to-confirm for destructive actions. onConfirm runs once the button was held for `duration` ms. */
export function HoldButton({ duration = 1200, onConfirm, hint = "Press and hold to confirm.", className,
  children, ...rest }) {
  const [state, setState] = useState("idle");
  const confirm = useRef(onConfirm);
  confirm.current = onConfirm;
  const hold = useRef(null);
  if (hold.current === null) {
    hold.current = createHold({ duration, onChange: setState, onConfirm: () => confirm.current?.() });
  }
  useEffect(() => () => hold.current.destroy(), []);
  const el = useRef(null);
  useLayoutEffect(() => setVar(el.current, "--jn-hold-duration", `${duration}ms`), [duration]);
  const h = hold.current;
  return (
    <button
      {...rest}
      ref={el}
      type="button"
      className={cx("jn-button", "jn-button--danger", "jn-hold", className)}
      data-state={state}
      data-duration={duration}
      onPointerDown={() => h.start()}
      onPointerMove={event => { if (pointerOutside(event.currentTarget, event)) h.cancel(); }}
      onPointerUp={() => h.cancel()}
      onPointerCancel={() => h.cancel()}
      onPointerLeave={() => h.cancel()}
      onKeyDown={event => { if (HOLD_KEYS.includes(event.key) && !event.repeat) { event.preventDefault(); h.start(); } }}
      onKeyUp={event => { if (HOLD_KEYS.includes(event.key)) h.cancel(); }}
      onBlur={() => h.cancel()}
      onContextMenu={event => event.preventDefault()}
    >
      <span className="jn-hold__fill" aria-hidden="true"></span>
      <span className="jn-button__label">{children}</span>
      <span className="jn-sr">{hint}</span>
    </button>
  );
}
