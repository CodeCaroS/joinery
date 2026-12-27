// Calendar math shared by Heatmap and Calendar (packages/core/behaviors/calendar.js), and the same
// layout from the Python helpers, so the HTML of the macros matches the frameworks for any month.
import { python } from "./python.js";
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { addMonths, calendarMonth, clampDay, dayFromKey, monthWeeks, startDay, yearWeeks } from "../packages/core/behaviors/calendar.js";

describe("addMonths", () => {
  test("keeps the day inside a shorter month", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-03-31", -1)).toBe("2026-02-28");
  });
  test("crosses years both ways", () => {
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(addMonths("2026-02-10", -12)).toBe("2025-02-10");
  });
});

describe("dayFromKey", () => {
  test("rows: a day across, a week down, swapped right to left", () => {
    expect(dayFromKey("ArrowRight", "2026-03-12")).toBe("2026-03-13");
    expect(dayFromKey("ArrowDown", "2026-03-12")).toBe("2026-03-19");
    expect(dayFromKey("ArrowRight", "2026-03-12", { rtl: true })).toBe("2026-03-11");
    expect(dayFromKey("ArrowLeft", "2026-03-12", { rtl: true })).toBe("2026-03-13");
  });
  test("columns: a week across, a day down", () => {
    expect(dayFromKey("ArrowRight", "2026-03-12", { layout: "columns" })).toBe("2026-03-19");
    expect(dayFromKey("ArrowDown", "2026-03-12", { layout: "columns" })).toBe("2026-03-13");
  });
  test("Home and End follow the start of the week", () => {
    // 12 March 2026 is a Thursday.
    expect(dayFromKey("Home", "2026-03-12")).toBe("2026-03-09");
    expect(dayFromKey("End", "2026-03-12")).toBe("2026-03-15");
    expect(dayFromKey("Home", "2026-03-12", { weekStart: 0 })).toBe("2026-03-08");
    expect(dayFromKey("End", "2026-03-12", { weekStart: 0 })).toBe("2026-03-14");
  });
  test("PageUp and PageDown by month, with Shift by year; other keys do nothing", () => {
    expect(dayFromKey("PageDown", "2026-01-31")).toBe("2026-02-28");
    expect(dayFromKey("PageUp", "2026-03-12", { shift: true })).toBe("2025-03-12");
    expect(dayFromKey("a", "2026-03-12")).toBe(null);
  });
});

describe("grids", () => {
  test("monthWeeks starts each row on weekStart and leaves the edges empty", () => {
    const monday = monthWeeks("2026-03", 1), sunday = monthWeeks("2026-03", 0);
    expect(monday[0]).toEqual([null, null, null, null, null, null, "2026-03-01"]);
    expect(sunday[0][0]).toBe("2026-03-01");
    expect(monday.flat().filter(Boolean)).toHaveLength(31);
    expect(monday.every(r => r.length === 7)).toBe(true);
  });
  test("yearWeeks covers every day once, months span their weeks", () => {
    const { weeks, months } = yearWeeks(2026, 1);
    expect(weeks.flat().filter(Boolean)).toHaveLength(365);
    expect(months.map(m => m.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(months.reduce((n, m) => n + m.span, 0)).toBe(weeks.length);
    expect(yearWeeks(2026, 1, "2026-03-01", "2026-03-31").weeks.flat().filter(Boolean)).toHaveLength(31);
  });
});

describe("calendarMonth", () => {
  test("limits: clamped days, disabled outside, month buttons off at the edges", () => {
    expect(clampDay("2026-03-31", "2026-04-01", "2026-04-30")).toBe("2026-04-01");
    expect(startDay({ month: "2026-04", today: "2026-03-13" })).toBe("2026-04-01");
    expect(startDay({ month: "2026-04", today: "2026-04-03" })).toBe("2026-04-03");
    const view = calendarMonth({ active: "2026-04-03", min: "2026-04-02", max: "2026-04-30" });
    expect(view.previous).toBe(null);
    expect(view.next).toBe(null);
    expect(view.rows.flat().find(c => c?.date === "2026-04-01").disabled).toBe(true);
  });
});

test("the Python helpers lay out the same months and labels", () => {
  const months = [];
  for (let y = 2024; y <= 2027; y++) for (let m = 1; m <= 12; m++) months.push(`${y}-${String(m).padStart(2, "0")}`);
  const js = months.flatMap(month => [0, 1].map(weekStart => calendarMonth({ active: `${month}-15`, value: `${month}-03`, today: `${month}-04`, marked: [`${month}-05`], disabled: [`${month}-06`], weekStart, min: "2024-02-10", max: "2027-11-20" })));
  const script = `
import json, sys
sys.path.insert(0, "packages/python/src")
from joinery.helpers import calendar_month
months = json.loads(sys.argv[1])
print(json.dumps([calendar_month(f"{m}-15", f"{m}-03", f"{m}-04", "2024-02-10", "2027-11-20", [f"{m}-05"], [f"{m}-06"], ws) for m in months for ws in (0, 1)]))`;
  const py = JSON.parse(execFileSync(python(), ["-c", script, JSON.stringify(months)], { encoding: "utf8" }));
  expect(py).toEqual(js);
});
