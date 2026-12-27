// CheckboxGroup: the values of the ticked boxes inside el, in the order they are shown. Read from the page,
// so it is right with and without an app that holds the value. An app that shows only some of its options,
// say while a search narrows them, passes the value it holds: what is ticked but not shown stays ticked.
export function checkedValues(el, held) {
  const boxes = [...el.querySelectorAll('input[type="checkbox"]')];
  const shown = new Set(boxes.map(box => box.value));
  return [...boxes.filter(box => box.checked).map(box => box.value), ...(held ?? []).filter(v => !shown.has(String(v)))];
}
