<script setup>
// Number field: a labelled type=number input between − and + buttons. v-model is a number or null (empty).
// Typing is allowed and checked by the browser against min, max and step; the buttons step and stay within
// them. unit ("kg") sits in the frame and is read with the input. The buttons are out of the tab order
// (arrow keys step the focused input) and named from decreaseLabel / increaseLabel ("{label}" is replaced).
// disabled or readonly also stops the buttons.
import { computed, ref, useAttrs } from "vue";
import { stepValue, atLimit, readNumber, stepLabel, saidText, numberInputMode, ignoreWheel } from "@codecaros/joinery-core/behaviors/number.js";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hint: String,
  error: String,
  modelValue: { type: Number, default: undefined },
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  unit: { type: String, default: undefined },
  width: { type: String, default: "s" },
  decreaseLabel: { type: String, default: "Decrease {label}" },
  increaseLabel: { type: String, default: "Increase {label}" },
});
const emit = defineEmits(["update:modelValue"]);
const attrs = useAttrs();
const controlAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const said = ref("");
const described = computed(() =>
  [props.unit && `${props.id}-unit`, props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
const on = v => v !== undefined && v !== false;
const locked = computed(() => on(attrs.disabled) || on(attrs.readonly) || on(attrs.readOnly));
const limit = direction => atLimit(props.modelValue, direction, { min: props.min, max: props.max, locked: locked.value });
function press(direction) {
  if (limit(direction)) return;
  const next = stepValue(props.modelValue, direction, props);
  said.value = saidText(next, props.unit, said.value);
  emit("update:modelValue", next);
}
</script>

<template>
  <div :class="['jn-field', 'jn-number', width !== 'full' && `jn-field--${width}`, attrs.class]">
    <label class="jn-field__label" :for="id">{{ label }}</label>
    <div class="jn-field__group">
      <button type="button" class="jn-number__step" tabindex="-1" :aria-controls="id" :aria-label="stepLabel(decreaseLabel, label)"
        :aria-disabled="limit(-1) ? 'true' : undefined" @click="press(-1)"><span class="jn-glyph jn-glyph--minus" aria-hidden="true"></span></button>
      <input v-bind="controlAttrs" type="number" :id="id" class="jn-field__control jn-number__input" :inputmode="numberInputMode(min)"
        :min="min" :max="max" :step="step" :value="modelValue ?? ''" :aria-describedby="described"
        :aria-invalid="error ? 'true' : undefined" @wheel.passive="ignoreWheel" @input="emit('update:modelValue', readNumber($event.target))" />
      <span v-if="unit" class="jn-field__affix" :id="`${id}-unit`">{{ unit }}</span>
      <button type="button" class="jn-number__step" tabindex="-1" :aria-controls="id" :aria-label="stepLabel(increaseLabel, label)"
        :aria-disabled="limit(1) ? 'true' : undefined" @click="press(1)"><span class="jn-glyph jn-glyph--plus" aria-hidden="true"></span></button>
    </div>
    <span class="jn-sr" role="status">{{ said }}</span>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
