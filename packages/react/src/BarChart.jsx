import { barLayout } from "@codecaros/joinery-core/behaviors/chart.js";
import { cx } from "./cx.js";

/**
 * BarChart: horizontal bars with the label and the value written beside each bar, so the chart reads as a
 * list without the picture and needs no legend or color key. title names the figure; summary says what
 * to take away ("Recipes holds half of all videos"). data: [{ label, value }] in the order to show (sort
 * it when ranking is the point); max sets the full bar width (the largest value by default); unit follows
 * every value. Values are shown as given: format them before passing them in.
 */
export function BarChart({ title, summary, data, max, unit, className, ...rest }) {
  if (!data?.length) return null; // no bars: the page says why (an EmptyState), not an empty frame
  return (
    <figure {...rest} className={cx("jn-chart", className)}>
      <figcaption className="jn-chart__title">{title}</figcaption>
      {summary && <p className="jn-chart__summary">{summary}</p>}
      <ul className="jn-chart__bars" role="list">
        {barLayout(data, max).map((row, i) => (
          <li key={i} className="jn-chart__row">
            <span className="jn-chart__label">{row.label}</span>
            <svg className="jn-chart__bar" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width={row.width} height="1"></rect></svg>
            <span className="jn-chart__value">{unit ? `${row.value} ${unit}` : String(row.value)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
