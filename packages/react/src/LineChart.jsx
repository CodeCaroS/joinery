import { linePoints, lineRange } from "@codecaros/joinery-core/behaviors/chart.js";
import { cx } from "./cx.js";

/**
 * LineChart: one line over time, with the lowest and highest value and the first and last label written
 * at its edges. title names the figure; summary is required and says what the line shows ("Saves doubled
 * in March"), since the picture is hidden from screen readers. points: [{ label, value }] in order. The
 * values are also in a table behind "Show data" (dataLabel), headed by labelHeader and valueHeader.
 * min and max fix the range (the data's own by default); unit follows the values.
 */
export function LineChart({ title, summary, points, min, max, unit, labelHeader = "When", valueHeader = "Value", dataLabel = "Show data", className, ...rest }) {
  if (!points?.length) return null; // no line: the page says why (an EmptyState), not an empty frame
  const values = points.map(p => p.value);
  const range = lineRange(values, { min, max });
  const show = v => (unit ? `${v} ${unit}` : String(v));
  return (
    <figure {...rest} className={cx("jn-chart", "jn-chart--line", className)}>
      <figcaption className="jn-chart__title">{title}</figcaption>
      <p className="jn-chart__summary">{summary}</p>
      <div className="jn-chart__plot" aria-hidden="true">
        <span className="jn-chart__top">{show(range.max)}</span>
        <svg className="jn-chart__svg" viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false"><polyline className="jn-chart__line" points={linePoints(values, { min, max })}></polyline></svg>
        <span className="jn-chart__bottom">{show(range.min)}</span>
        <span className="jn-chart__start">{points[0]?.label}</span>
        <span className="jn-chart__end">{points.at(-1)?.label}</span>
      </div>
      <details className="jn-chart__data">
        <summary>{dataLabel}</summary>
        <table className="jn-chart__table">
          <thead><tr><th scope="col">{labelHeader}</th><th scope="col">{valueHeader}</th></tr></thead>
          <tbody>{points.map((p, i) => <tr key={i}><th scope="row">{p.label}</th><td>{show(p.value)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
