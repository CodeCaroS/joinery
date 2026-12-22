<script setup>
// Segmented control. options: [{ value, label }]; v-model holds the selected value.
// label names the group for screen readers.
import { IconText } from "./icon-text.js";
defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="jn-segmented" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="jn-segmented__option"
      :data-value="option.value"
      :aria-pressed="option.value === modelValue ? 'true' : 'false'"
      @click="emit('update:modelValue', option.value)"
    ><IconText :icons="option">{{ option.label }}</IconText></button>
  </div>
</template>
