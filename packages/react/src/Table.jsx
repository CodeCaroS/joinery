import { useState } from "react";
import { cellText, nextDirection, sortRows } from "@codecaros/joinery-core/behaviors/table.js";
import { cx } from "./cx.js";

/**
 * Table for data people compare across rows. columns: [{ key, label, numeric?, sortable? }]; rows: objects
 * keyed by column. The first column (or rowHeader) heads each row. sort: { key, direction } to start
 * with; pressing a sortable header sorts by it and calls onSort({ key, direction }). The wrapper is a
 * focusable region named by the caption that scrolls sideways when the table is wider than the screen.
 * density "compact" or "comfortable" changes the cell padding. stack turns each row into a card with the
 * column names beside the values when the table is narrower than 40rem, and keeps the table roles explicit.
 * stickyHeader keeps the column names in view in a table that scrolls down in its own region, stickyColumn
 * keeps the row names when it scrolls sideways; put the row header first for that.
 */
export function Table({ id, caption, columns, rows, rowHeader = columns[0]?.key, sort: initialSort, density = "default", stack = false, stickyHeader = false, stickyColumn = false, onSort, className, ...rest }) {
  const [sort, setSort] = useState(initialSort ?? null);
  const column = columns.find(c => c.key === sort?.key);
  const shown = sortRows(rows, column, sort?.direction);
  const press = key => {
    const next = { key, direction: nextDirection(sort, key) };
    setSort(next);
    onSort?.(next);
  };
  return (
    <div {...rest} className={cx("jn-table", density !== "default" && `jn-table--${density}`, stack && "jn-table--stack", stickyHeader && "jn-table--sticky-header", stickyColumn && "jn-table--sticky-column", className)} role="region" aria-labelledby={`${id}-caption`} tabIndex={0}>
      <table className="jn-table__table" id={id} role={stack ? "table" : undefined}>
        <caption className="jn-table__caption" id={`${id}-caption`}>{caption}</caption>
        <thead role={stack ? "rowgroup" : undefined}>
          <tr role={stack ? "row" : undefined}>
            {columns.map(c => (
              <th key={c.key} scope="col" role={stack ? "columnheader" : undefined} className={cx("jn-table__head", c.numeric && "jn-table__head--numeric")}
                aria-sort={c.sortable && sort?.key === c.key ? sort.direction : undefined}>
                {c.sortable
                  ? <button type="button" className="jn-table__sort" data-key={c.key} onClick={() => press(c.key)}>{c.label}<span className="jn-table__arrow" aria-hidden="true"></span></button>
                  : c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role={stack ? "rowgroup" : undefined}>
          {shown.map((row, i) => (
            <tr key={row.id ?? i} role={stack ? "row" : undefined}>
              {columns.map(c => {
                const Cell = c.key === rowHeader ? "th" : "td";
                return (
                  <Cell key={c.key} scope={c.key === rowHeader ? "row" : undefined} role={stack ? (c.key === rowHeader ? "rowheader" : "cell") : undefined}
                    data-label={stack && c.key !== rowHeader ? c.label : undefined}
                    className={cx("jn-table__cell", c.key === rowHeader && "jn-table__cell--row", c.numeric && "jn-table__cell--numeric")}>
                    {cellText(row[c.key])}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
