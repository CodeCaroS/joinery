import { useEffect, useRef } from "react";
import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
import { focusCell, heatmapFromEvent, heatmapLayout, heatmapLevel, heatmapStop, revealCell } from "@codecaros/joinery-core/behaviors/heatmap.js";
import { cx } from "./cx.js";

/**
 * Heatmap: a table of cells whose level shows as a dot that grows with it, so it reads without color; each
 * cell is named with its row, column and level ("12 March 2026: Read"). Without a preset, rows and
 * columns are free labels and values are keyed "row/column". A preset lays out time: year (weekdays × weeks),
 * month (a calendar page), week (days × hours), day (hours × quarter hours) or years (years × months); see
 * heatmap.js for their keys. levels names 2 to 5 levels, the first meaning nothing. One Tab stop, arrow keys
 * inside. selectable makes the cells buttons, and onSelect gets the key of the one clicked; without it they are
 * images to read, so nobody meets hundreds of buttons that do nothing. current marks a cell (today, this hour) and is the first
 * Tab stop; the grid scrolls to it on a phone.
 */
export function Heatmap({ label, preset, values = {}, levels = ["Nothing", "Done"], current, year, month, date, fromYear, toYear, start, end,
  rows = [], columns = [], weekStart = 1, monthNames = MONTH_NAMES, dayNames = DAY_NAMES, selectable = false, onSelect, className, ...rest }) {
  const scroller = useRef(null);
  const layout = heatmapLayout({ preset, label, year, month, date, fromYear, toYear, start, end, rows, columns, weekStart, monthNames, dayNames });
  const stop = heatmapStop(layout, current);
  const level = key => heatmapLevel(values[key], levels.length);
  useEffect(() => { revealCell(scroller.current, stop); }, [stop]);
  const onKeyDown = event => {
    const next = heatmapFromEvent(event, event.currentTarget, layout);
    if (next) focusCell(event.currentTarget, next);
  };
  // One cell: a button when it can be chosen, otherwise an image with the same name.
  const Cell = selectable ? "button" : "span";
  return (
    <div {...rest} className={cx("jn-heatmap", className)} data-steps={levels.length}>
      <div className="jn-heatmap__scroll" ref={scroller}>
        <table role="grid" className="jn-heatmap__grid" data-nav={layout.nav} data-week-start={weekStart} onKeyDown={onKeyDown}>
          <caption className="jn-heatmap__caption"><span className="jn-heatmap__title">{layout.caption}</span></caption>
          <thead>
            <tr><td className="jn-heatmap__corner"></td>{layout.head.map((h, i) => <th key={i} scope="col" colSpan={h.span} className="jn-heatmap__column">{h.label}</th>)}</tr>
          </thead>
          <tbody>
            {layout.rows.map((row, r) => (
              <tr key={r}>
                <th scope="row" className="jn-heatmap__row">{row.label}</th>
                {row.cells.map((cell, c) => (
                  <td key={c} className="jn-heatmap__slot">{cell && (
                    <Cell {...(selectable ? { type: "button" } : { role: "img" })} className="jn-heatmap__cell" data-key={cell.key} data-level={level(cell.key)} tabIndex={cell.key === stop ? 0 : -1}
                      aria-label={`${cell.label}: ${levels[level(cell.key)]}`} aria-current={cell.key === current ? layout.current : undefined}
                      onClick={selectable ? () => onSelect?.(cell.key) : undefined}><span className="jn-heatmap__dot" aria-hidden="true"></span></Cell>
                  )}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="jn-heatmap__legend">{levels.map((name, i) => <li key={i} className="jn-heatmap__key"><span className="jn-heatmap__swatch" data-level={i} aria-hidden="true"><span className="jn-heatmap__dot"></span></span>{name}</li>)}</ul>
    </div>
  );
}
