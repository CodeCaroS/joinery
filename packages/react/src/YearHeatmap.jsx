import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
import { Heatmap } from "./Heatmap.jsx";

/**
 * Deprecated: use <Heatmap preset="year" current={today}>. YearHeatmap draws the same Heatmap, with today
 * as its current day, and stays until 0.49 so apps can move over.
 */
export function YearHeatmap({ label, values = {}, levels = ["Nothing", "Done"], today, year, start, end, weekStart = 1,
  monthNames = MONTH_NAMES, dayNames = DAY_NAMES, onSelect, ...rest }) {
  return <Heatmap {...rest} preset="year" label={label} values={values} levels={levels} current={today} year={year} start={start} end={end}
    weekStart={weekStart} monthNames={monthNames} dayNames={dayNames} onSelect={onSelect} />;
}
