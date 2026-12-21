<script>
  // Sparkline: a word-sized line beside a number (in a StatTile, a table cell), showing the trend and
  // nothing else: no axes, no values. label says the trend in words; screen readers hear it, the line is hidden.
  import { linePoints } from "@codecaros/joinery-core/behaviors/chart.js";
  let { values, label, class: className, ...rest } = $props();
</script>

{#if values?.length}<span {...rest} class={["jn-sparkline", className]}><svg class="jn-sparkline__svg" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polyline class="jn-sparkline__line" points={linePoints(values, { height: 24 })}></polyline></svg><span class="jn-sr">{label}</span></span>{/if}
