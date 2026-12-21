<script setup>
// Select: a native <select> with a visible label, hint and error, styled like TextField. id is required.
// options: [{ value, label }]. v-model holds the chosen value. Other attributes go to the control.
import { computed, useAttrs } from "vue";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  hint: String,
  error: String,
  width: { type: String, default: "full" },
  modelValue: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
// class goes on the field, as in React, Svelte and Jinja; every other attribute on the control.
const attrs = useAttrs();
const controlAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const described = computed(() =>
  [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<template>
  <div :class="['jn-field', width !== 'full' && `jn-field--${width}`, attrs.class]">
    <label class="jn-field__label" :for="id">{{ label }}</label>
    <select v-bind="controlAttrs" :id="id" class="jn-field__control jn-select" :aria-describedby="described"
      :aria-invalid="error ? 'true' : undefined" @change="emit('update:modelValue', $event.target.value)">
      <option v-for="o in options" :key="o.value" :value="o.value" :selected="o.value === modelValue">{{ o.label }}</option>
    </select>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
