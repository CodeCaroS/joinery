import { useLayoutEffect, useRef } from "react";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * Progress line. value 0 to 100; leave it out while the amount is unknown. The fill is set through the CSSOM,
 * not a style attribute, so a strict Content Security Policy needs no 'unsafe-inline' for it.
 */
export function ProgressLine({ label, value, className, ...rest }) {
  const known = typeof value === "number";
  const pct = known ? Math.min(100, Math.max(0, value)) : undefined;
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  useLayoutEffect(() => setVar(ref.current, "--jn-progress", known ? `${pct}%` : undefined), [known, pct]);
  return (
    <div
      {...rest}
      ref={refs}
      className={cx("jn-progress", !known && "jn-progress--indeterminate", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={known ? String(pct) : undefined}
    >
      <span className="jn-progress__fill"></span>
    </div>
  );
}
