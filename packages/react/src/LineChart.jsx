import { useEffect, useRef } from "react";
import { createLineChart, linePoints, lineRange } from "@codecaros/joinery-core/behaviors/chart.js";
import { cx } from "./cx.js";
import { useRefs } from "./refs.js";

/**
 * LineChart: one line over time, with the lowest and highest value and the first and last label written
 * at its edges. title names the figure; summary is required and says what the line shows ("Saves doubled
 * in March"), since the picture is hidden from screen readers. points: [{ label, value }] in order. The
 * values are also in a table behind "Show data" (dataLabel), headed by labelHeader and valueHeader.
 * min and max fix the range (the data's own by default); unit follows the values. The points can be
 * picked one at a time (one Tab stop, arrow keys, pointing or tapping) and show a tooltip with label and value.
 */
export function LineChart({ title, summary, points, min, max, unit, labelHeader = "When", valueHeader = "Value", dataLabel = "Show data", className, ...rest }) {
  const ref = useRef(null);
  const refs = useRefs(ref, rest.ref);
  const ctl = useRef(null);
  useEffect(() => { if (!ref.current) return; ctl.current = createLineChart(ref.current); return () => ctl.current.destroy(); }, [points?.length > 0]);
  useEffect(() => { ctl.current?.refresh(); });
  if (!points?.length) return null; // no line: the page says why (an EmptyState), not an empty frame
  const values = points.map(p => p.value);
  const range = lineRange(values, { min, max });
  const show = v => (unit ? `${v} ${unit}` : String(v));
  return (
    <figure {...rest} ref={refs} className={cx("jn-chart", "jn-chart--line", className)}>
      <figcaption className="jn-chart__title">{title}</figcaption>
      <p className="jn-chart__summary">{summary}</p>
      <div className="jn-chart__plot">
        <span className="jn-chart__top" aria-hidden="true">{show(range.max)}</span>
        <svg className="jn-chart__svg" viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false" aria-hidden="true"><polyline className="jn-chart__line" points={linePoints(values, { min, max })}></polyline><line className="jn-chart__guide" x1="0" y1="0" x2="0" y2="40"></line><line className="jn-chart__dot" x1="0" y1="0" x2="0" y2="0"></line></svg>
        <span className="jn-chart__bottom" aria-hidden="true">{show(range.min)}</span>
        <span className="jn-chart__start" aria-hidden="true">{points[0]?.label}</span>
        <span className="jn-chart__end" aria-hidden="true">{points.at(-1)?.label}</span>
        <div className="jn-chart__track" role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={points.length - 1}
          aria-valuenow={points.length - 1} aria-valuetext={`${points.at(-1).label}: ${show(points.at(-1).value)}`}></div>
        <span className="jn-chart__tip" aria-hidden="true"></span>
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
