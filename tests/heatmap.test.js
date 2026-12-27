// Heatmap layouts (packages/core/behaviors/heatmap.js): every preset counts days, months and hours right,
// leap years included, and the Python helper gives the same table, so the macro matches the frameworks.
import { python } from "./python.js";
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { dayRange, heatmapFromKey, heatmapLayout, heatmapLevel, heatmapStop } from "../packages/core/behaviors/heatmap.js";

const cells = layout => layout.rows.flatMap(r => r.cells).filter(Boolean);

describe("presets", () => {
  test("year: 365 days, 366 in a leap year, the month names span their weeks", () => {
    expect(cells(heatmapLayout({ preset: "year", year: 2026 }))).toHaveLength(365);
    expect(cells(heatmapLayout({ preset: "year", year: 2028 }))).toHaveLength(366);
    expect(cells(heatmapLayout({ preset: "year", year: 2000 }))).toHaveLength(366);
    expect(cells(heatmapLayout({ preset: "year", year: 2100 }))).toHaveLength(365);
    const year = heatmapLayout({ preset: "year", year: 2028, label: "Reading" });
    expect(year.caption).toBe("Reading 2028");
    expect(year.keys).toContain("2028-02-29");
    expect(year.head.map(h => h.label)).toEqual(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
    expect(year.head.reduce((n, h) => n + h.span, 0)).toBe(year.rows[0].cells.length);
    expect(year.rows.map(r => r.label)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  });
  test("month: the right number of days for every month, February in leap years", () => {
    const lengths = m => cells(heatmapLayout({ preset: "month", month: m })).length;
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => lengths(`2026-${String(m).padStart(2, "0")}`))).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
    expect(lengths("2028-02")).toBe(29);
    expect(lengths("2100-02")).toBe(28);
    expect(lengths("2000-02")).toBe(29);
    const march = heatmapLayout({ preset: "month", month: "2026-03", label: "Reading" });
    expect(march.caption).toBe("Reading March 2026");
    expect(march.head.map(h => h.label)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(march.rows.map(r => r.label)).toEqual(["1", "2–8", "9–15", "16–22", "23–29", "30–31"]);
    expect(heatmapLayout({ preset: "month", month: "2026-03", weekStart: 0 }).head[0].label).toBe("Sun");
  });
  test("week: 7 days × 24 hours from the start of the week, across months and years", () => {
    const week = heatmapLayout({ preset: "week", date: "2026-03-12", label: "Visits" });
    expect(week.caption).toBe("Visits 9–15 March 2026");
    expect(week.rows.map(r => r.label)).toEqual(["Mon 9", "Tue 10", "Wed 11", "Thu 12", "Fri 13", "Sat 14", "Sun 15"]);
    expect(week.keys).toHaveLength(168);
    expect(week.rows[3].cells[9]).toEqual({ key: "2026-03-12T09", label: "Thursday 12 March 2026, 09:00" });
    expect(heatmapLayout({ preset: "week", date: "2026-04-01" }).caption).toBe("30 March – 5 April 2026");
    expect(heatmapLayout({ preset: "week", date: "2026-01-01" }).caption).toBe("29 December 2025 – 4 January 2026");
    expect(heatmapLayout({ preset: "week", date: "2028-02-29" }).keys).toContain("2028-02-29T23");
    // The week around the change to summer time (29 March 2026 in Europe) still has 7 whole days.
    expect(heatmapLayout({ preset: "week", date: "2026-03-29" }).rows.map(r => r.label)).toEqual(["Mon 23", "Tue 24", "Wed 25", "Thu 26", "Fri 27", "Sat 28", "Sun 29"]);
  });
  test("day: 24 hours × 4 quarters", () => {
    const day = heatmapLayout({ preset: "day", date: "2026-03-12", label: "Focus" });
    expect(day.caption).toBe("Focus 12 March 2026");
    expect(day.keys).toHaveLength(96);
    expect(day.head.map(h => h.label)).toEqual([":00", ":15", ":30", ":45"]);
    expect(day.rows[9].cells[1]).toEqual({ key: "2026-03-12T09:15", label: "12 March 2026, 09:15" });
  });
  test("years: one row per year, 12 months each", () => {
    const years = heatmapLayout({ preset: "years", fromYear: 2024, toYear: 2026, label: "Books" });
    expect(years.caption).toBe("Books 2024–2026");
    expect(years.rows.map(r => r.label)).toEqual(["2024", "2025", "2026"]);
    expect(years.keys).toHaveLength(36);
    expect(years.rows[2].cells[2]).toEqual({ key: "2026-03", label: "March 2026" });
  });
  test("no preset: a free matrix of labels", () => {
    const m = heatmapLayout({ label: "Habits", rows: ["Reading", { key: "run", label: "Running" }], columns: ["Mon", "Tue"] });
    expect(m.caption).toBe("Habits");
    expect(m.head.map(h => h.label)).toEqual(["Mon", "Tue"]);
    expect(m.rows[1]).toEqual({ label: "Running", cells: [{ key: "run/Mon", label: "Running, Mon" }, { key: "run/Tue", label: "Running, Tue" }] });
  });
  test("month and day names in another language", () => {
    const monate = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    const tage = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
    const m = heatmapLayout({ preset: "month", month: "2026-03", monthNames: monate, dayNames: tage });
    expect(m.caption).toBe("März 2026");
    expect(m.head[0].label).toBe("Mon");
    expect(m.rows[0].cells[6].label).toBe("1 März 2026");
    expect(dayRange("2026-03-30", "2026-04-05", monate)).toBe("30 März – 5 April 2026");
  });
});

describe("levels and the Tab stop", () => {
  test("levels are whole numbers inside the range", () => {
    expect([undefined, null, "x", -1, 0, 1.7, 2, 9].map(v => heatmapLevel(v, 3))).toEqual([0, 0, 0, 0, 0, 1, 2, 2]);
    expect([Infinity, -Infinity, NaN].map(v => heatmapLevel(v, 3))).toEqual([2, 0, 0]);
  });
  test("the current cell when it is shown, else the first", () => {
    const year = heatmapLayout({ preset: "year", year: 2026, start: "2026-03-01", end: "2026-03-31" });
    expect(heatmapStop(year, "2026-03-12")).toBe("2026-03-12");
    expect(heatmapStop(year, "2026-05-01")).toBe("2026-03-01");
  });
});

describe("keys", () => {
  const week = heatmapLayout({ preset: "week", date: "2026-03-12" });
  const opts = l => ({ nav: l.nav, rows: l.rows, keys: l.keys });
  test("grid: arrows move a cell, Home and End to the row's ends, Ctrl to the first and last", () => {
    expect(heatmapFromKey("ArrowRight", "2026-03-12T09", opts(week))).toBe("2026-03-12T10");
    expect(heatmapFromKey("ArrowDown", "2026-03-12T09", opts(week))).toBe("2026-03-13T09");
    expect(heatmapFromKey("ArrowRight", "2026-03-12T09", { ...opts(week), rtl: true })).toBe("2026-03-12T08");
    expect(heatmapFromKey("ArrowRight", "2026-03-12T23", opts(week))).toBe(null);
    expect(heatmapFromKey("Home", "2026-03-12T09", opts(week))).toBe("2026-03-12T00");
    expect(heatmapFromKey("End", "2026-03-12T09", opts(week))).toBe("2026-03-12T23");
    expect(heatmapFromKey("Home", "2026-03-12T09", { ...opts(week), ctrl: true })).toBe("2026-03-09T00");
    expect(heatmapFromKey("End", "2026-03-12T09", { ...opts(week), ctrl: true })).toBe("2026-03-15T23");
    expect(heatmapFromKey("PageDown", "2026-03-12T09", opts(week))).toBe(null);
  });
  test("grid: empty slots are skipped", () => {
    const rows = [{ cells: [{ key: "a" }, null, { key: "c" }] }, { cells: [null, { key: "e" }, null] }];
    expect(heatmapFromKey("ArrowRight", "a", { rows, keys: ["a", "c", "e"] })).toBe("c");
    expect(heatmapFromKey("ArrowDown", "a", { rows, keys: ["a", "c", "e"] })).toBe(null);
  });
  test("dates: a month layout moves by day and week, and stops at its edges", () => {
    const march = heatmapLayout({ preset: "month", month: "2026-03" });
    expect(heatmapFromKey("ArrowDown", "2026-03-12", opts(march))).toBe("2026-03-19");
    expect(heatmapFromKey("ArrowRight", "2026-03-31", opts(march))).toBe(null);
    expect(heatmapFromKey("ArrowLeft", "2026-03-01", opts(march))).toBe(null);
  });
  test("dates: Home, End, PageUp and PageDown past the shown days stop at the nearest one", () => {
    const march = heatmapLayout({ preset: "month", month: "2026-03" });
    expect(heatmapFromKey("End", "2026-03-31", opts(march))).toBe(null);
    expect(heatmapFromKey("End", "2026-03-30", opts(march))).toBe("2026-03-31");
    expect(heatmapFromKey("Home", "2026-03-03", opts(march))).toBe("2026-03-02");
    expect(heatmapFromKey("Home", "2026-03-01", opts(march))).toBe(null);
    expect(heatmapFromKey("PageDown", "2026-03-12", opts(march))).toBe("2026-03-31");
    expect(heatmapFromKey("PageUp", "2026-03-12", opts(march))).toBe("2026-03-01");
    const part = heatmapLayout({ preset: "year", year: 2026, start: "2026-03-04", end: "2026-04-20" });
    expect(heatmapFromKey("Home", "2026-03-05", opts(part))).toBe("2026-03-04");
  });
  test("years given as text count as numbers", () => {
    expect(heatmapLayout({ preset: "years", fromYear: "2024", toYear: "2025" }).rows.map(r => r.label)).toEqual(["2024", "2025"]);
    expect(heatmapLayout({ preset: "year", year: "2026" }).keys.length).toBe(365);
  });
});

describe("Python", () => {
  const cases = [
    { preset: "year", year: 2026, label: "Reading" }, { preset: "year", year: 2028, weekStart: 0 },
    { preset: "year", year: 2026, start: "2026-03-01", end: "2026-03-31" },
    { preset: "month", month: "2028-02", label: "Reading" }, { preset: "month", month: "2026-03", weekStart: 0 },
    { preset: "week", date: "2026-01-01", label: "Visits" }, { preset: "week", date: "2026-03-29", weekStart: 0 },
    { preset: "day", date: "2028-02-29" }, { preset: "years", fromYear: 2024, toYear: 2026, label: "Books" },
    { label: "Habits", rows: ["Reading", { key: "run", label: "Running" }], columns: ["Mon", "Tue"] },
    { preset: "years", fromYear: "2024", toYear: "2025" }, { rows: [{ key: "k", label: null }], columns: ["a"] },
  ];
  test("heatmap_layout gives the same tables", () => {
    const script = `import json,sys
sys.path.insert(0, "packages/python/src")
from joinery.helpers import heatmap_layout
out = []
for c in json.loads(sys.stdin.read()):
    c = dict(c)
    if "fromYear" in c: c["from_year"] = c.pop("fromYear")
    if "toYear" in c: c["to_year"] = c.pop("toYear")
    if "weekStart" in c: c["week_start"] = c.pop("weekStart")
    out.append(heatmap_layout(**c))
print(json.dumps(out, ensure_ascii=False))`;
    const py = JSON.parse(execFileSync(python(), ["-c", script], { input: JSON.stringify(cases), encoding: "utf8" }));
    expect(py).toEqual(cases.map(c => heatmapLayout(c)));
  });
});
