<script setup>
// Checkbox group: a fieldset with a legend and one native checkbox per option, for several answers to one
// question. id names the group and is the first box's id; the others get `${id}-${value}`.
// options: [{ value, label, hint? }]. v-model holds the list of ticked values, in the order of the
// options, then those not among the options now.
// scroll puts a long list in a box of its own that scrolls. Other attributes go to the fieldset.
import { computed, ref } from "vue";
import { checkedValues } from "@codecaros/joinery-core/behaviors/checked.js";
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  hint: String,
  error: String,
  scroll: Boolean,
  modelValue: { type: Array, default: () => [] },
});
const emit = defineEmits(["update:modelValue"]);
const list = ref(null);
const described = computed(() =>
  [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
const boxId = i => (i === 0 ? props.id : `${props.id}-${props.options[i].value}`);
const about = (o, i) => [o.hint && `${boxId(i)}-about`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined;
</script>

<template>
  <fieldset class="jn-checks" :aria-describedby="described">
    <legend class="jn-checks__legend">{{ label }}</legend>
    <p v-if="hint" class="jn-checks__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-checks__error" :id="`${id}-error`">{{ error }}</p>
    <div ref="list" :class="['jn-checks__list', scroll && 'jn-checks__list--scroll']">
      <div v-for="(o, i) in options" :key="o.value" class="jn-check">
        <input type="checkbox" class="jn-check__input" :id="boxId(i)" :name="id" :value="o.value"
          :aria-describedby="about(o, i)" :aria-invalid="error ? 'true' : undefined"
          :checked="(modelValue ?? []).includes(o.value)" @change="emit('update:modelValue', checkedValues(list, modelValue))" />
        <label class="jn-check__label" :for="boxId(i)">{{ o.label }}</label>
        <p v-if="o.hint" class="jn-check__hint" :id="`${boxId(i)}-about`">{{ o.hint }}</p>
      </div>
    </div>
  </fieldset>
</template>
