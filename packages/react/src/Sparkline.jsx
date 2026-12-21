import { linePoints } from "@codecaros/joinery-core/behaviors/chart.js";
import { cx } from "./cx.js";

/**
 * Sparkline: a word-sized line beside a number (in a StatTile, a table cell), showing the trend and nothing
 * else: no axes, no values. label says the trend in words ("Rising from 12 to 30 this week"); screen
 * readers hear it, the line is hidden from them. values: the numbers in order.
 */
export function Sparkline({ values, label, className, ...rest }) {
  if (!values?.length) return null;
  return (
    <span {...rest} className={cx("jn-sparkline", className)}>
      <svg className="jn-sparkline__svg" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polyline className="jn-sparkline__line" points={linePoints(values, { height: 24 })}></polyline></svg>
      <span className="jn-sr">{label}</span>
    </span>
  );
}
