// Number field: − and + step the value by step, snapped to the step grid from min and kept within min and
// max. Typed input is left as typed; the browser checks it against min, max and step.

const decimals = n => (String(n).split(".")[1] ?? "").length;
const given = n => n !== undefined && n !== null && n !== "" && !Number.isNaN(Number(n));

/** The next value after a press: direction -1 or 1. An empty field starts at min, or 0 within the limits. */
export function stepValue(value, direction, { min, max, step = 1 } = {}) {
  const s = Number(step) > 0 ? Number(step) : 1;
  const lo = given(min) ? Number(min) : -Infinity, hi = given(max) ? Number(max) : Infinity;
  const base = given(min) ? Number(min) : 0;
  let next;
  if (!given(value)) next = Math.min(Math.max(base, lo), hi);
  else {
    const k = (Number(value) - base) / s;
    // Off the grid, the first press lands on the grid in that direction; on it, one step further.
    const snapped = direction > 0 ? Math.floor(k + 1e-9) + 1 : Math.ceil(k - 1e-9) - 1;
    next = base + snapped * s;
  }
  next = Math.min(Math.max(next, lo), hi);
  return Number(next.toFixed(Math.max(decimals(s), decimals(base))));
}

/** True when a press in this direction would not change the value. */
export const atLimit = (value, direction, { min, max } = {}) =>
  given(value) && (direction < 0 ? given(min) && Number(value) <= Number(min) : given(max) && Number(value) >= Number(max));

/** The input's number, or null when it is empty or not a number. */
export const readNumber = input => (input.value === "" || Number.isNaN(input.valueAsNumber) ? null : input.valueAsNumber);

/** "Decrease {label}" -> "Decrease Weight". */
export const stepLabel = (template, label) => String(template).replace("{label}", label);
