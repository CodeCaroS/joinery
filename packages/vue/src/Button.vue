<script setup>
// Button. variant: "primary" | "secondary" | "quiet" | "danger". size "small" is for dense rows and cards.
// disabled uses aria-disabled so the button stays focusable and its reason (aria-describedby) is read.
// loading keeps the width, shows a running line and ignores clicks, so a double click sends nothing twice.
import { ICON, IconText } from "./icon-text.js";
const props = defineProps({
  variant: { type: String, default: "primary" },
  size: { type: String, default: "medium" },
  type: { type: String, default: "button" },
  disabled: Boolean,
  loading: Boolean,
  iconStart: ICON,
  iconEnd: ICON,
});
const emit = defineEmits(["click"]);
function onClick(event) {
  if (props.disabled || props.loading) { event.preventDefault(); return; }
  emit("click", event);
}
</script>

<template>
  <button
    :type="type"
    :class="['jn-button', `jn-button--${variant}`, size === 'small' && 'jn-button--small']"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    @click="onClick"
  ><span class="jn-button__label"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }"><slot /></IconText></span></button>
</template>
