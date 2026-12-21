<script>
  // LineChart: one line over time, with the lowest and highest value and the first and last label written
  // at its edges. title names the figure; summary is required and says what the line shows, since the
  // picture is hidden from screen readers. points: [{ label, value }] in order. The values are also in a
  // table behind "Show data" (dataLabel), headed by labelHeader and valueHeader. min and max fix the range.
  import { linePoints, lineRange } from "@codecaros/joinery-core/behaviors/chart.js";
  let { title, summary, points, min, max, unit, labelHeader = "When", valueHeader = "Value", dataLabel = "Show data", class: className, ...rest } = $props();
  const values = $derived(points.map(p => p.value));
  const range = $derived(lineRange(values, { min, max }));
  const show = v => (unit ? `${v} ${unit}` : String(v));
</script>

{#if points?.length}
<figure {...rest} class={["jn-chart", "jn-chart--line", className]}>
  <figcaption class="jn-chart__title">{title}</figcaption>
  <p class="jn-chart__summary">{summary}</p>
  <div class="jn-chart__plot" aria-hidden="true">
    <span class="jn-chart__top">{show(range.max)}</span>
    <svg class="jn-chart__svg" viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false"><polyline class="jn-chart__line" points={linePoints(values, { min, max })}></polyline></svg>
    <span class="jn-chart__bottom">{show(range.min)}</span>
    <span class="jn-chart__start">{points[0]?.label}</span>
    <span class="jn-chart__end">{points.at(-1)?.label}</span>
  </div>
  <details class="jn-chart__data">
    <summary>{dataLabel}</summary>
    <table class="jn-chart__table">
      <thead><tr><th scope="col">{labelHeader}</th><th scope="col">{valueHeader}</th></tr></thead>
      <tbody>{#each points as p, i (i)}<tr><th scope="row">{p.label}</th><td>{show(p.value)}</td></tr>{/each}</tbody>
    </table>
  </details>
</figure>
{/if}
