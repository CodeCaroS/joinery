import { useEffect, useRef, useState } from "react";
import { CALENDAR_TEXTS, DAY_NAMES, MONTH_NAMES, addMonths, calendarMonth, clampDay, dayFromEvent, focusDay, startDay, weekdayOrder } from "@codecaros/joinery-core/behaviors/calendar.js";
import { cx } from "./cx.js";

/**
 * Calendar: one month of days to choose one (APG date picker grid). value is the chosen ISO day ("2026-03-12");
 * onChange gets the new one. With onChange and value the app holds the state, otherwise the component does.
 * month ("2026-03") is shown when no day is chosen; today marks the day (pass it from the app, so the server
 * and the browser agree). min and max limit the choice, disabled lists days that cannot be chosen, marked
 * lists days that carry something (a dot, read as "has entries"). Arrow keys move by day and week, Home and
 * End to the week's ends, PageUp and PageDown by month (Shift: year); onMonth gets each month shown.
 * The data attributes on the root carry the same settings for enhance.js, which draws other months in Jinja pages.
 */
export function Calendar({ value, month, today, min, max, marked = [], disabled = [], weekStart = 1, monthNames = MONTH_NAMES, dayNames = DAY_NAMES,
  texts, onChange, onMonth, className, ...rest }) {
  const t = { ...CALENDAR_TEXTS, ...texts };
  const [own, setOwn] = useState(value);
  const selected = onChange && value !== undefined ? value : own;
  const [active, setActive] = useState(() => startDay({ value, month, today, min, max }));
  const grid = useRef(null);
  const wantFocus = useRef(false);
  const shown = useRef(active.slice(0, 7));
  useEffect(() => { if (value) setActive(clampDay(value, min, max)); }, [value, min, max]);
  useEffect(() => {
    if (shown.current !== active.slice(0, 7)) { shown.current = active.slice(0, 7); onMonth?.(shown.current); }
    if (wantFocus.current) { wantFocus.current = false; focusDay(grid.current, active); }
  }, [active]);
  const view = calendarMonth({ active, value: selected, today, min, max, marked, disabled, weekStart, monthNames, markedLabel: t.marked });
  const move = (to, focus) => { wantFocus.current = focus; setActive(clampDay(to, min, max)); };
  const onKeyDown = event => { const to = dayFromEvent(event, event.currentTarget, "rows"); if (to) move(to, true); };
  const choose = cell => {
    if (cell.disabled) return;
    setActive(cell.date);
    if (cell.date === selected) return;
    setOwn(cell.date);
    onChange?.(cell.date);
  };
  return (
    <div {...rest} className={cx("jn-calendar", className)} data-value={selected || undefined} data-today={today} data-min={min} data-max={max}
      data-marked-days={marked.length ? marked.join(" ") : undefined} data-disabled-days={disabled.length ? disabled.join(" ") : undefined}
      data-month-names={monthNames !== MONTH_NAMES ? monthNames.join("|") : undefined} data-marked-label={t.marked !== CALENDAR_TEXTS.marked ? t.marked : undefined}>
      <div className="jn-calendar__nav">
        <button type="button" className="jn-calendar__step" data-step="-1" aria-label={t.previous} aria-disabled={view.previous ? undefined : "true"} onClick={() => view.previous && move(addMonths(active, -1), false)}><span className="jn-calendar__chevron" aria-hidden="true"></span></button>
        <div className="jn-calendar__title" aria-live="polite">{view.title}</div>
        <button type="button" className="jn-calendar__step" data-step="1" aria-label={t.next} aria-disabled={view.next ? undefined : "true"} onClick={() => view.next && move(addMonths(active, 1), false)}><span className="jn-calendar__chevron" aria-hidden="true"></span></button>
      </div>
      <table role="grid" aria-label={view.title} className="jn-calendar__grid" ref={grid} data-week-start={weekStart} onKeyDown={onKeyDown}>
        <thead><tr>{weekdayOrder(weekStart, dayNames).map(name => <th key={name} scope="col" abbr={name} className="jn-calendar__weekday">{name.slice(0, 2)}</th>)}</tr></thead>
        <tbody>
          {view.rows.map(row => (
            <tr key={row.find(Boolean).date}>
              {row.map((cell, i) => (
                <td key={i} className="jn-calendar__slot" aria-selected={cell?.selected ? "true" : undefined}>{cell && (
                  <button type="button" className="jn-calendar__day" data-date={cell.date} tabIndex={cell.stop ? 0 : -1} aria-label={cell.label} aria-pressed={cell.selected ? "true" : undefined}
                    aria-current={cell.today ? "date" : undefined} aria-disabled={cell.disabled ? "true" : undefined}
                    data-marked={cell.marked ? "" : undefined} onClick={() => choose(cell)}>{cell.day}</button>
                )}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
