<script setup>
// Radio group: a fieldset with a legend and native radio buttons. id names the group and is the first
// radio's id; the others get `${id}-${value}`. options: [{ value, label }]. v-model holds the chosen value.
// Hint and error describe the whole group. Other attributes go to the fieldset.
import { computed } from "vue";
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  hint: String,
  error: String,
  required: Boolean,
  modelValue: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
const described = computed(() =>
  [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
const optionId = i => (i === 0 ? props.id : `${props.id}-${props.options[i].value}`);
</script>

<template>
  <fieldset role="radiogroup" class="jn-radios" :aria-invalid="error ? 'true' : undefined" :aria-describedby="described">
    <legend class="jn-radios__legend">{{ label }}</legend>
    <p v-if="hint" class="jn-radios__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-radios__error" :id="`${id}-error`">{{ error }}</p>
    <div v-for="(o, i) in options" :key="o.value" class="jn-radios__option">
      <input type="radio" class="jn-radios__input" :id="optionId(i)" :name="id" :value="o.value" :required="required || undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        :checked="o.value === modelValue" @change="emit('update:modelValue', o.value)" />
      <label class="jn-radios__label" :for="optionId(i)">{{ o.label }}</label>
    </div>
  </fieldset>
</template>
