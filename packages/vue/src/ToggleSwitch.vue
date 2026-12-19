<script setup>
// Toggle switch for a setting that applies at once (no Save button). label says what is on:
// "Autoplay videos", not "Autoplay?". v-model holds the boolean.
// disabled uses aria-disabled so it stays focusable and its reason can be read.
const props = defineProps({ label: { type: String, required: true }, modelValue: Boolean, disabled: Boolean });
const emit = defineEmits(["update:modelValue"]);
function toggle() { if (!props.disabled) emit("update:modelValue", !props.modelValue); }
</script>

<template>
  <button type="button" role="switch" class="jn-switch" :aria-checked="modelValue ? 'true' : 'false'"
    :aria-disabled="disabled ? 'true' : undefined" @click="toggle">
    <span class="jn-switch__label">{{ label }}</span>
    <span class="jn-switch__track" aria-hidden="true"><span class="jn-switch__thumb"></span></span>
  </button>
</template>
