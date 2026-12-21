import { useEffect, useRef } from "react";
import { DAY_NAMES, MONTH_NAMES, dayFromEvent, dayLabel, focusDay, revealDay, weekdayOrder, yearWeeks } from "@codecaros/joinery-core/behaviors/calendar.js";
import { cx } from "./cx.js";

/**
 * YearHeatmap: one cell per day of a year, a week per column, for habits and streaks. values maps ISO days
 * ("2026-03-12") to a level, an index into levels (2 to 5 names, the first meaning nothing). A level shows as
 * a dot that grows with it, so it reads without color; each day is a button named "12 March 2026: done".
 * Arrow keys move by day and week, PageUp and PageDown by month; only one day is a Tab stop. onSelect gets
 * the day clicked. today (ISO) marks the day and is the first Tab stop; the grid scrolls to it on a phone.
 * start and end (ISO days within the year) show only part of it.
 */
export function YearHeatmap({ year, label, values = {}, levels = ["Nothing", "Done"], today, weekStart = 1, start, end,
  monthNames = MONTH_NAMES, dayNames = DAY_NAMES, onSelect, className, ...rest }) {
  const scroller = useRef(null);
  const { weeks, months } = yearWeeks(year, weekStart, start, end);
  const days = weeks.flat().filter(Boolean);
  const stop = days.includes(today) ? today : days[0];
  const top = levels.length - 1;
  const level = date => Math.max(0, Math.min(top, Math.trunc(Number(values[date] ?? 0)) || 0));
  useEffect(() => { if (scroller.current) revealDay(scroller.current, stop); }, [stop]);
  const onKeyDown = event => {
    const to = dayFromEvent(event, event.currentTarget, "columns");
    if (to) focusDay(event.currentTarget, to);
  };
  return (
    <div {...rest} className={cx("jn-heatmap", className)} data-steps={levels.length}>
      <div className="jn-heatmap__scroll" ref={scroller}>
        <table role="grid" className="jn-heatmap__grid" data-week-start={weekStart} onKeyDown={onKeyDown}>
          <caption className="jn-heatmap__caption">{`${label} ${year}`}</caption>
          <thead>
            <tr><td className="jn-heatmap__corner"></td>{months.map(({ month, span }) => <th key={month} scope="col" colSpan={span} className="jn-heatmap__month">{monthNames[month - 1].slice(0, 3)}</th>)}</tr>
          </thead>
          <tbody>
            {weekdayOrder(weekStart, dayNames).map((name, row) => (
              <tr key={name}>
                <th scope="row" className="jn-heatmap__weekday">{name.slice(0, 3)}</th>
                {weeks.map((week, col) => (
                  <td key={col} className="jn-heatmap__slot">{week[row] && (
                    <button type="button" className="jn-heatmap__cell" data-date={week[row]} data-level={level(week[row])} tabIndex={week[row] === stop ? 0 : -1}
                      aria-label={`${dayLabel(week[row], monthNames)}: ${levels[level(week[row])]}`} aria-current={week[row] === today ? "date" : undefined}
                      onClick={() => onSelect?.(week[row])}><span className="jn-heatmap__dot" aria-hidden="true"></span></button>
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
