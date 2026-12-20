import { cx } from "./cx.js";

/**
 * Stat tile. compare is required on purpose: a number without a comparison changes no decision.
 * flag marks the outlier: a line for the eye, flagLabel in words for screen readers.
 */
export function StatTile({ label, value, compare, flag = false, flagLabel = "Needs attention", className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-stat", flag && "jn-stat--flag", className)}>
      <p className="jn-stat__label">{label}</p>
      <p className="jn-stat__value">{value}</p>
      <p className="jn-stat__compare">{compare}</p>
      {flag && <p className="jn-sr">{flagLabel}</p>}
    </div>
  );
}
