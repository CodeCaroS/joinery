// CheckboxGroup: the values of the ticked boxes inside el, in the order they are shown. Read from the page,
// so it is right with and without an app that holds the value.
export const checkedValues = el => [...el.querySelectorAll('input[type="checkbox"]:checked')].map(box => box.value);
