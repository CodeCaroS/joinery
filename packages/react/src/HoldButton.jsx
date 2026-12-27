import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createAnnouncer } from "@codecaros/joinery-core/behaviors/announce.js";
import { createHold, HOLD_KEYS, holdSpeech, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";
import { IconText } from "./IconText.jsx";

/**
 * Hold-to-confirm for destructive actions. onConfirm runs once the button was held for `duration` ms. A shorter
 * press, or the plain click of a screen reader, voice or switch control, asks instead: the label then starts with
 * confirmLabel and a second press confirms. Screen readers hear the question and, after it, confirmedLabel with the action.
 */
export function HoldButton({ duration = 1200, onConfirm, hint = "Press and hold to confirm, or press twice.", confirmLabel = "Confirm:", confirmedLabel = "Confirmed:", className,
  iconStart, iconEnd, children, ...rest }) {
  const [state, setState] = useState("idle");
  const confirm = useRef(onConfirm);
  confirm.current = onConfirm;
  const el = useRef(null);
  const refs = useRefs(el, rest.ref);
  const announce = useRef(null);
  const change = useRef(null);
  change.current = next => { setState(next); if (el.current) announce.current?.(holdSpeech(el.current, next, confirmedLabel)); };
  const hold = useRef(null);
  if (hold.current === null) {
    hold.current = createHold({ duration, onChange: next => change.current(next), onConfirm: () => confirm.current?.() });
  }
  useEffect(() => { announce.current = createAnnouncer(el.current); return () => hold.current.destroy(); }, []);
  useLayoutEffect(() => setVar(el.current, "--jn-hold-duration", `${duration}ms`), [duration]);
  const h = hold.current;
  return (
    <button
      {...rest}
      ref={refs}
      type="button"
      className={cx("jn-button", "jn-button--danger", "jn-hold", className)}
      data-state={state}
      data-duration={duration}
      onPointerDown={() => h.start()}
      onPointerMove={event => { if (pointerOutside(event.currentTarget, event)) h.cancel(); }}
      onPointerUp={() => h.cancel()}
      onClick={event => { event.currentTarget.focus(); h.press(); rest.onClick?.(event); }}
      onPointerCancel={() => h.cancel()}
      onPointerLeave={() => h.cancel()}
      onKeyDown={event => {
        if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); if (!event.repeat) h.start({ key: true }); }
        if (event.key === "Escape" && h.leave()) event.preventDefault();
      }}
      onKeyUp={event => { if (HOLD_KEYS.includes(event.key)) { event.preventDefault(); h.keyUp(); } }}
      onBlur={() => h.leave()}
      onContextMenu={event => event.preventDefault()}
    >
      <span className="jn-hold__fill" aria-hidden="true"></span>
      <span className="jn-button__label"><span className="jn-hold__ask">{confirmLabel} </span><IconText icons={{ iconStart, iconEnd }}>{children}</IconText></span>
      <span className="jn-sr">{hint}</span>
    </button>
  );
}
