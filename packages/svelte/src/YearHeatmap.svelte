<script>
  // Deprecated: use <Heatmap preset="year" current={today}>. YearHeatmap draws the same Heatmap, with today
  // as its current day, and stays until 0.49 so apps can move over.
  import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
  import Heatmap from "./Heatmap.svelte";
  let { label, values = {}, levels = ["Nothing", "Done"], today, year, start, end, weekStart = 1, monthNames = MONTH_NAMES, dayNames = DAY_NAMES,
    onselect, ...rest } = $props();
</script>

<Heatmap {...rest} preset="year" {label} {values} {levels} current={today} {year} {start} {end} {weekStart} {monthNames} {dayNames} {onselect} />
