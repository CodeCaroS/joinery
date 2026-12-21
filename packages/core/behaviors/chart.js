// Charts: the numbers behind BarChart, LineChart and Sparkline, shared by React, Vue, Svelte and the Python
// package (helpers.py repeats them, the parity test keeps them equal). Everything is drawn as SVG
// attributes (width, points), never as style attributes, so the charts work under a strict CSP.
const round = v => Math.round(v * 10000) / 10000;

/** Bars: each value as a share of max (the largest value by default), 0 to 100. Negative values count as 0. */
export function barLayout(data = [], max) {
  const top = max ?? Math.max(0, ...data.map(d => d.value));
  return data.map(d => ({ ...d, width: top > 0 ? round(Math.min(Math.max(d.value, 0), top) / top * 100) : 0 }));
}

/** The range a line is drawn in: min and max of the values unless given. */
export function lineRange(values = [], { min, max } = {}) {
  if (!values.length) return { min: min ?? 0, max: max ?? 0 };
  return { min: min ?? Math.min(...values), max: max ?? Math.max(...values) };
}

/**
 * Points for an SVG polyline over a width x height box: the first value at the left edge, the last at the
 * right, higher values further up. A single value, or values that are all equal, sit in the middle.
 */
export function linePoints(values = [], { width = 100, height = 40, min, max } = {}) {
  if (!values.length) return "";
  const r = lineRange(values, { min, max });
  const span = r.max - r.min;
  return values.map((v, i) => {
    const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * width;
    const y = span > 0 ? height - ((Math.min(Math.max(v, r.min), r.max) - r.min) / span) * height : height / 2;
    return `${round(x)},${round(y)}`;
  }).join(" ");
}
