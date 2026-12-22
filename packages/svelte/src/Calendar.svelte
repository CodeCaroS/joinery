<script>
  // Calendar: one month of days to choose one (APG date picker grid). bind:value holds the chosen ISO day
  // ("2026-03-12"); onchange gets it. month ("2026-03") is shown when no day is chosen; today marks the day
  // (pass it from the app, so the server and the browser agree). min and max limit the choice, disabled lists
  // days that cannot be chosen, marked lists days that carry something (a dot, read as "has entries"). Arrow
  // keys move by day and week, Home and End to the week's ends, PageUp and PageDown by month (Shift: year);
  // onmonth gets each month shown. The data attributes on the root carry the same settings for enhance.js.
  import { tick, untrack } from "svelte";
  import { CALENDAR_TEXTS, DAY_NAMES, MONTH_NAMES, addMonths, calendarMonth, clampDay, dayFromEvent, focusDay, startDay, weekdayOrder } from "@codecaros/joinery-core/behaviors/calendar.js";
  let { value = $bindable(), month, today, min, max, marked = [], disabled = [], weekStart = 1, monthNames = MONTH_NAMES, dayNames = DAY_NAMES,
    texts, onchange, onmonth, class: className, ...rest } = $props();
  const t = $derived({ ...CALENDAR_TEXTS, ...texts });
  let active = $state(untrack(() => startDay({ value, month, today, min, max })));
  let grid = $state();
  let shown = untrack(() => active.slice(0, 7));
  $effect(() => { if (value) active = clampDay(value, untrack(() => min), untrack(() => max)); });
  $effect(() => { const now = active.slice(0, 7); if (now !== shown) { shown = now; untrack(() => onmonth?.(now)); } });
  const view = $derived(calendarMonth({ active, value, today, min, max, marked, disabled, weekStart, monthNames, markedLabel: t.marked }));
  const move = async (to, focus) => { active = clampDay(to, min, max); if (focus) { await tick(); focusDay(grid, active); } };
  const onkeydown = event => { const to = dayFromEvent(event, event.currentTarget, "rows"); if (to) move(to, true); };
  const choose = cell => {
    if (cell.disabled) return;
    active = cell.date;
    if (cell.date === value) return;
    value = cell.date;
    onchange?.(cell.date);
  };
</script>

<div {...rest} class={["jn-calendar", className]} data-value={value || undefined} data-today={today} data-min={min} data-max={max}
  data-marked-days={marked.length ? marked.join(" ") : undefined} data-disabled-days={disabled.length ? disabled.join(" ") : undefined}
  data-month-names={monthNames !== MONTH_NAMES ? monthNames.join("|") : undefined} data-marked-label={t.marked !== CALENDAR_TEXTS.marked ? t.marked : undefined}>
  <div class="jn-calendar__nav">
    <button type="button" class="jn-calendar__step" data-step="-1" aria-label={t.previous} aria-disabled={view.previous ? undefined : "true"} onclick={() => view.previous && move(addMonths(active, -1), false)}><span class="jn-calendar__chevron" aria-hidden="true"></span></button>
    <div class="jn-calendar__title" aria-live="polite">{view.title}</div>
    <button type="button" class="jn-calendar__step" data-step="1" aria-label={t.next} aria-disabled={view.next ? undefined : "true"} onclick={() => view.next && move(addMonths(active, 1), false)}><span class="jn-calendar__chevron" aria-hidden="true"></span></button>
  </div>
  <table role="grid" aria-label={view.title} class="jn-calendar__grid" bind:this={grid} data-week-start={weekStart} {onkeydown}>
    <thead><tr>{#each weekdayOrder(weekStart, dayNames) as name (name)}<th scope="col" abbr={name} class="jn-calendar__weekday">{name.slice(0, 2)}</th>{/each}</tr></thead>
    <tbody>
      {#each view.rows as row (row.find(Boolean).date)}
        <tr>{#each row as cell}<td class="jn-calendar__slot" aria-selected={cell?.selected ? "true" : undefined}>{#if cell}<button type="button" class="jn-calendar__day" data-date={cell.date} tabindex={cell.stop ? 0 : -1} aria-label={cell.label} aria-pressed={cell.selected ? "true" : undefined}
          aria-current={cell.today ? "date" : undefined} aria-disabled={cell.disabled ? "true" : undefined}
          data-marked={cell.marked ? "" : undefined} onclick={() => choose(cell)}>{cell.day}</button>{/if}</td>{/each}</tr>
      {/each}
    </tbody>
  </table>
</div>
