<script>
  // BarChart: horizontal bars with the label and the value written beside each bar, so the chart reads as
  // a list without the picture and needs no legend. title names the figure; summary says what to take away.
  // data: [{ label, value }] in the order to show; max sets the full bar width (the largest value by
  // default); unit follows every value. Values are shown as given: format them before passing them in.
  import { barLayout } from "@codecaros/joinery-core/behaviors/chart.js";
  let { title, summary, data, max, unit, class: className, ...rest } = $props();
  const rows = $derived(barLayout(data, max));
</script>

{#if data?.length}
<figure {...rest} class={["jn-chart", className]}>
  <figcaption class="jn-chart__title">{title}</figcaption>
  {#if summary}<p class="jn-chart__summary">{summary}</p>{/if}
  <ul class="jn-chart__bars" role="list">
    {#each rows as row, i (i)}
      <li class="jn-chart__row">
        <span class="jn-chart__label">{row.label}</span>
        <svg class="jn-chart__bar" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width={row.width} height="1"></rect></svg>
        <span class="jn-chart__value">{unit ? `${row.value} ${unit}` : String(row.value)}</span>
      </li>
    {/each}
  </ul>
</figure>
{/if}
