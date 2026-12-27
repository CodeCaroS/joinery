import { onUpdated } from "vue";

/**
 * The value of a text control. A given v-model sets the text. Without one the field keeps what was typed when it
 * renders again, and a form can reset it: value is only what it starts with, until the app gives another one.
 * Returns the attributes to spread on the control. attrs is useAttrs(), control the ref on the control.
 */
export function useStartValue(props, attrs, control) {
  const start = attrs.value;
  let last = start;
  onUpdated(() => {
    if (props.modelValue !== undefined || attrs.value === last) return;
    last = attrs.value;
    const text = String(last ?? "");
    if (control.value.value === text) return; // the app only repeats what was typed
    control.value.defaultValue = text;
    control.value.value = text;
  });
  return () => {
    if (props.modelValue !== undefined) return { value: props.modelValue };
    if (start === undefined) return {};
    // Vue writes "value" again with every render, over what was typed; defaultValue only when it changes.
    return typeof document === "undefined" ? { value: start } : { ".defaultValue": start };
  };
}
