<script setup>
// Select: a native <select> with a visible label, hint and error, styled like TextField. id is required.
// options: [{ value, label }]. v-model holds the chosen value. Other attributes go to the control.
import { computed } from "vue";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  hint: String,
  error: String,
  modelValue: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
const described = computed(() =>
  [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<template>
  <div class="jn-field">
    <label class="jn-field__label" :for="id">{{ label }}</label>
    <select v-bind="$attrs" :id="id" class="jn-field__control jn-select" :aria-describedby="described"
      :aria-invalid="error ? 'true' : undefined" @change="emit('update:modelValue', $event.target.value)">
      <option v-for="o in options" :key="o.value" :value="o.value" :selected="o.value === modelValue">{{ o.label }}</option>
    </select>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
