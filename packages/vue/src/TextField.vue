<script setup>
// Text field with a visible label. id is required: it ties label, hint and error to the control.
// multiline renders a textarea. v-model holds the text. Other attributes go to the control. clearLabel
// ("Clear {label}") adds a clear button in the frame, shown while there is text; not with multiline.
import { computed, onBeforeUnmount, onMounted, ref, useAttrs } from "vue";
import { clearInput, fieldActionName, onReset } from "@codecaros/joinery-core/behaviors/field.js";
import { useStartValue } from "./start-value.js";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hint: String,
  error: String,
  width: { type: String, default: "full" },
  prefix: { type: String, default: undefined },
  suffix: { type: String, default: undefined },
  clearLabel: { type: String, default: undefined },
  multiline: Boolean,
  modelValue: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
// class goes on the field, as in React, Svelte and Jinja; every other attribute on the control.
const attrs = useAttrs();
const input = ref(null);
const value = useStartValue(props, attrs, input);
const controlAttrs = computed(() => { const { class: _, value: __, ...rest } = attrs; return { ...rest, ...value() }; });
// prefix and suffix sit in the field's frame and describe the input; not with multiline.
const affixed = computed(() => !props.multiline && Boolean(props.prefix || props.suffix || props.clearLabel));
const typed = ref(undefined);
let stopReset;
onMounted(() => { stopReset = onReset(input.value, () => { typed.value = input.value?.value; }); });
onBeforeUnmount(() => stopReset?.());
const filled = computed(() => Boolean(props.modelValue !== undefined ? props.modelValue : typed.value ?? attrs.value));
const set = v => v !== undefined && v !== false;
const locked = computed(() => set(attrs.disabled) || set(attrs.readonly) || set(attrs.readOnly));
function onInput(event) { typed.value = event.target.value; emit("update:modelValue", event.target.value); }
const described = computed(() =>
  [affixed.value && props.prefix && `${props.id}-prefix`, affixed.value && props.suffix && `${props.id}-suffix`,
    props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<template>
  <div :class="['jn-field', width !== 'full' && `jn-field--${width}`, attrs.class]">
    <label class="jn-field__label" :for="id">{{ label }}</label>
    <div v-if="affixed" class="jn-field__group">
      <span v-if="prefix" class="jn-field__affix" :id="`${id}-prefix`">{{ prefix }}</span>
      <input
        v-bind="controlAttrs"
        :id="id"
        class="jn-field__control"
        :aria-describedby="described"
        :aria-invalid="error ? 'true' : undefined"
        ref="input"
        @input="onInput"
      />
      <span v-if="suffix" class="jn-field__affix" :id="`${id}-suffix`">{{ suffix }}</span>
      <button v-if="clearLabel" type="button" class="jn-field__clear" :aria-controls="id" :aria-label="fieldActionName(clearLabel, label)"
        :hidden="!filled || locked" @click="clearInput(input)"><span class="jn-glyph jn-glyph--clear" aria-hidden="true"></span></button>
    </div>
    <component v-else
      :is="multiline ? 'textarea' : 'input'"
      v-bind="controlAttrs"
      :id="id"
      class="jn-field__control"
      :aria-describedby="described"
      :aria-invalid="error ? 'true' : undefined"
      ref="input"
      @input="onInput"
    />
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
