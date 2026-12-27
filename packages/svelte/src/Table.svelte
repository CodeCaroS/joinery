<script>
  // Table for data people compare across rows. columns: [{ key, label, numeric?, sortable? }]; rows: objects
  // keyed by column. The first column (or rowHeader) heads each row. sort: { key, direction } to start
  // with; pressing a sortable header sorts by it and calls onsort({ key, direction }). The wrapper is a
  // focusable region named by the caption that scrolls sideways when the table is wider than the screen.
  import { cellText, nextDirection, sortRows } from "@codecaros/joinery-core/behaviors/table.js";
  let { id, caption, columns, rows, rowHeader, sort: initialSort, density = "default", stack = false, stickyHeader = false, stickyColumn = false, onsort, class: className, ...rest } = $props();
  let current = $state(initialSort ?? null);
  const head = $derived(rowHeader ?? columns[0]?.key);
  const shown = $derived(sortRows(rows, columns.find(c => c.key === current?.key), current?.direction));
  function press(key) {
    current = { key, direction: nextDirection(current, key) };
    onsort?.(current);
  }
</script>

<div {...rest} class={["jn-table", density !== "default" && `jn-table--${density}`, stack && "jn-table--stack", stickyHeader && "jn-table--sticky-header", stickyColumn && "jn-table--sticky-column", className]} role="region" aria-labelledby={`${id}-caption`} tabindex="0">
  <table class="jn-table__table" {id} role={stack ? "table" : undefined}>
    <caption class="jn-table__caption" id={`${id}-caption`}>{caption}</caption>
    <thead role={stack ? "rowgroup" : undefined}>
      <tr role={stack ? "row" : undefined}>
        {#each columns as c (c.key)}
          <th scope="col" role={stack ? "columnheader" : undefined} class={["jn-table__head", c.numeric && "jn-table__head--numeric"]}
            aria-sort={c.sortable && current?.key === c.key ? current.direction : undefined}>
            {#if c.sortable}<button type="button" class="jn-table__sort" data-key={c.key} onclick={() => press(c.key)}>{c.label}<span class="jn-table__arrow" aria-hidden="true"></span></button>{:else}{c.label}{/if}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody role={stack ? "rowgroup" : undefined}>
      {#each shown as row, i (row.id ?? i)}
        <tr role={stack ? "row" : undefined}>
          {#each columns as c (c.key)}
            {#if c.key === head}<th scope="row" role={stack ? "rowheader" : undefined} class={["jn-table__cell", "jn-table__cell--row", c.numeric && "jn-table__cell--numeric"]}>{cellText(row[c.key])}</th>{:else}<td role={stack ? "cell" : undefined} data-label={stack ? c.label : undefined} class={["jn-table__cell", c.numeric && "jn-table__cell--numeric"]}>{cellText(row[c.key])}</td>{/if}
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
