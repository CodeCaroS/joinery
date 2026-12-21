<script>
  // YearHeatmap: one cell per day of a year, a week per column, for habits and streaks. values maps ISO days
  // ("2026-03-12") to a level, an index into levels (2 to 5 names, the first meaning nothing). A level shows as
  // a dot that grows with it, so it reads without color; each day is a button named "12 March 2026: done".
  // Arrow keys move by day and week, PageUp and PageDown by month; only one day is a Tab stop. onselect gets
  // the day clicked. today (ISO) marks the day and is the first Tab stop; the grid scrolls to it on a phone.
  // start and end (ISO days within the year) show only part of it.
  import { DAY_NAMES, MONTH_NAMES, dayFromEvent, dayLabel, focusDay, revealDay, weekdayOrder, yearWeeks } from "@codecaros/joinery-core/behaviors/calendar.js";
  let { year, label, values = {}, levels = ["Nothing", "Done"], today, weekStart = 1, start, end, monthNames = MONTH_NAMES, dayNames = DAY_NAMES,
    onselect, class: className, ...rest } = $props();
  let scroller = $state();
  const grid = $derived(yearWeeks(year, weekStart, start, end));
  const stop = $derived.by(() => { const days = grid.weeks.flat().filter(Boolean); return days.includes(today) ? today : days[0]; });
  const level = date => Math.max(0, Math.min(levels.length - 1, Math.trunc(Number(values[date] ?? 0)) || 0));
  $effect(() => { if (scroller) revealDay(scroller, stop); });
  const onkeydown = event => {
    const to = dayFromEvent(event, event.currentTarget, "columns");
    if (to) focusDay(event.currentTarget, to);
  };
</script>

<div {...rest} class={["jn-heatmap", className]} data-steps={levels.length}>
  <div class="jn-heatmap__scroll" bind:this={scroller}>
    <table role="grid" class="jn-heatmap__grid" data-week-start={weekStart} {onkeydown}>
      <caption class="jn-heatmap__caption">{`${label} ${year}`}</caption>
      <thead>
        <tr><td class="jn-heatmap__corner"></td>{#each grid.months as m (m.month)}<th scope="col" colspan={m.span} class="jn-heatmap__month">{monthNames[m.month - 1].slice(0, 3)}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each weekdayOrder(weekStart, dayNames) as name, row (name)}
          <tr>
            <th scope="row" class="jn-heatmap__weekday">{name.slice(0, 3)}</th>
            {#each grid.weeks as week}<td class="jn-heatmap__slot">{#if week[row]}<button type="button" class="jn-heatmap__cell" data-date={week[row]} data-level={level(week[row])} tabindex={week[row] === stop ? 0 : -1}
              aria-label={`${dayLabel(week[row], monthNames)}: ${levels[level(week[row])]}`} aria-current={week[row] === today ? "date" : undefined}
              onclick={() => onselect?.(week[row])}><span class="jn-heatmap__dot" aria-hidden="true"></span></button>{/if}</td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <ul class="jn-heatmap__legend">{#each levels as name, i (i)}<li class="jn-heatmap__key"><span class="jn-heatmap__swatch" data-level={i} aria-hidden="true"><span class="jn-heatmap__dot"></span></span>{name}</li>{/each}</ul>
</div>
