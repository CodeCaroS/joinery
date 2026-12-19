import { cx } from "./cx.js";

/** Progress line. value 0 to 100; leave it out while the amount is unknown. */
export function ProgressLine({ label, value, className, ...rest }) {
  const known = typeof value === "number";
  const pct = known ? Math.min(100, Math.max(0, value)) : undefined;
  return (
    <div
      {...rest}
      className={cx("jn-progress", !known && "jn-progress--indeterminate", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={known ? String(pct) : undefined}
      style={known ? { "--jn-progress": `${pct}%` } : undefined}
    >
      <span className="jn-progress__fill"></span>
    </div>
  );
}
