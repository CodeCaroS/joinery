<script setup>
// Checkbox with its label beside it, for a choice sent with a form. For consent: one box per purpose,
// never checked in advance, the label names what is agreed to. v-model holds the boolean.
// todo strikes the label through once ticked, for a list that is worked off.
import { computed, useAttrs } from "vue";
defineOptions({ inheritAttrs: false });
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true }, hint: String,
  error: String, modelValue: Boolean, todo: Boolean });
const emit = defineEmits(["update:modelValue"]);
// class goes on the wrapper, as in React, Svelte and Jinja; every other attribute on the box.
const attrs = useAttrs();
const controlAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const described = computed(() => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<template>
  <div :class="['jn-check', todo && 'jn-check--todo', attrs.class]">
    <input v-bind="controlAttrs" type="checkbox" :id="id" class="jn-check__input" :checked="modelValue"
      :aria-describedby="described" :aria-invalid="error ? 'true' : undefined"
      @change="emit('update:modelValue', $event.target.checked)" />
    <label class="jn-check__label" :for="id">{{ label }}</label>
    <p v-if="hint" class="jn-check__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-check__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
