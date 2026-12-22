<script>
  // Heatmap: a table of cells whose level shows as a dot that grows with it, so it reads without color; each
  // cell is named with its row, column and level ("12 March 2026: Read"). Without a preset, rows and
  // columns are free labels and values are keyed "row/column". A preset lays out time: year (weekdays × weeks),
  // month (a calendar page), week (days × hours), day (hours × quarter hours) or years (years × months); see
  // heatmap.js for their keys. levels names 2 to 5 levels, the first meaning nothing. One Tab stop, arrow keys
  // inside. selectable makes the cells buttons, and onselect gets the key of the one clicked; without it they are
  // images to read, so nobody meets hundreds of buttons that do nothing. current marks a cell (today, this hour) and is the first
  // Tab stop; the grid scrolls to it on a phone.
  import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
  import { focusCell, heatmapFromEvent, heatmapLayout, heatmapLevel, heatmapStop, revealCell } from "@codecaros/joinery-core/behaviors/heatmap.js";
  let { label, preset, values = {}, levels = ["Nothing", "Done"], current, year, month, date, fromYear, toYear, start, end, rows = [], columns = [],
    weekStart = 1, monthNames = MONTH_NAMES, dayNames = DAY_NAMES, selectable = false, onselect, class: className, ...rest } = $props();
  let scroller = $state();
  const layout = $derived(heatmapLayout({ preset, label, year, month, date, fromYear, toYear, start, end, rows, columns, weekStart, monthNames, dayNames }));
  const stop = $derived(heatmapStop(layout, current));
  const level = key => heatmapLevel(values[key], levels.length);
  $effect(() => { if (scroller) revealCell(scroller, stop); });
  const onkeydown = event => {
    const next = heatmapFromEvent(event, event.currentTarget, layout);
    if (next) focusCell(event.currentTarget, next);
  };
</script>

<div {...rest} class={["jn-heatmap", className]} data-steps={levels.length}>
  <div class="jn-heatmap__scroll" bind:this={scroller}>
    <table role="grid" class="jn-heatmap__grid" data-nav={layout.nav} data-week-start={weekStart} {onkeydown}>
      <caption class="jn-heatmap__caption"><span class="jn-heatmap__title">{layout.caption}</span></caption>
      <thead>
        <tr><td class="jn-heatmap__corner"></td>{#each layout.head as h, i (i)}<th scope="col" colspan={h.span} class="jn-heatmap__column">{h.label}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each layout.rows as row, r (r)}
          <tr>
            <th scope="row" class="jn-heatmap__row">{row.label}</th>
            {#each row.cells as cell}<td class="jn-heatmap__slot">{#if cell}<svelte:element this={selectable ? "button" : "span"} type={selectable ? "button" : undefined} role={selectable ? undefined : "img"} class="jn-heatmap__cell" data-key={cell.key} data-level={level(cell.key)} tabindex={cell.key === stop ? 0 : -1}
              aria-label={`${cell.label}: ${levels[level(cell.key)]}`} aria-current={cell.key === current ? layout.current : undefined}
              onclick={selectable ? () => onselect?.(cell.key) : undefined}><span class="jn-heatmap__dot" aria-hidden="true"></span></svelte:element>{/if}</td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <ul class="jn-heatmap__legend">{#each levels as name, i (i)}<li class="jn-heatmap__key"><span class="jn-heatmap__swatch" data-level={i} aria-hidden="true"><span class="jn-heatmap__dot"></span></span>{name}</li>{/each}</ul>
</div>
