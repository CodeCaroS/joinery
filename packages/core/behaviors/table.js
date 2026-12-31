// Table sorting, shared by every renderer: sortRows(rows, column, direction) returns a new, stably sorted
// list. Numeric columns compare numbers (an empty or non-numeric value counts as the lowest); the others
// compare text without case, with accented letters beside their plain ones (Ä next to A). joinery.helpers.sort_rows does the same in Python, so the server renders
// the same order. cellText gives the text shown in a cell.

import { safeHref } from "./url.js";

export const SORT_TEXTS = { ascending: "ascending", descending: "descending" };

export function cellText(value) {
  return value === undefined || value === null ? "" : String(value);
}

function sortKey(value, numeric) {
  if (numeric) {
    const n = value === "" || value === null || value === undefined || typeof value === "boolean" ? NaN : Number(value);
    return Number.isNaN(n) ? -Infinity : n;
  }
  // The plain letters first, the accents only decide between equal ones. No Intl.Collator: Python has to get
  // the same order, and the order must not depend on the language of the browser.
  const text = cellText(value).toLowerCase();
  return `${text.replaceAll("ß", "ss").normalize("NFD").replace(/\p{M}/gu, "")}\u0000${text}`;
}

/** rows sorted by column.key; direction "ascending" or "descending"; anything else keeps the order. */
export function sortRows(rows, column, direction) {
  if (!column || (direction !== "ascending" && direction !== "descending")) return [...rows];
  const sign = direction === "descending" ? -1 : 1;
  return rows
    .map((row, i) => ({ row, i, k: sortKey(row[column.key], column.numeric) }))
    .sort((a, b) => (a.k < b.k ? -sign : a.k > b.k ? sign : a.i - b.i))
    .map(x => x.row);
}

/** The next direction when a header is pressed: ascending first, then it flips. */
export function nextDirection(sort, key) {
  return sort?.key === key && sort.direction === "ascending" ? "descending" : "ascending";
}

/**
 * Whether a press on a row's link opens the row on this page: a plain click or Enter. With Ctrl, Cmd, Shift or
 * Alt, or another mouse button, the browser does what it always does with a link, such as a new tab.
 */
export function opensHere(event) {
  return !event.defaultPrevented && !event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** The address a row opens (its field rowHref), or undefined when it has none or an unsafe one: then it stays text. */
export const rowAddress = (row, rowHref) => (rowHref ? safeHref(row[rowHref]) : undefined);

/** One key per row for a framework's list: its id, else its address, else its place. The focus stays with the row so. */
export function rowKeys(rows, rowHref) {
  const seen = new Set();
  return rows.map((row, i) => {
    let key = String(row.id ?? rowAddress(row, rowHref) ?? `#${i}`);
    if (seen.has(key)) key = `${key}#${i}`;
    seen.add(key);
    return key;
  });
}
