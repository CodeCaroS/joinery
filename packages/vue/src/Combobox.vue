<script setup>
// Combobox: a text field that filters a list of options as you type (APG combobox, listbox popup).
// options: [{ value, label }]. v-model: the chosen value, or with multiple an array shown as chips.
// Emits "search" with the text, for an app that loads options itself (:filter="false", loading while
// it does). A status line says how many results there are. For a few known options, Select stays better.
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useAttrs } from "vue";
import { createCombobox, COMBOBOX_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
import { fill } from "@codecaros/joinery-core/behaviors/chips.js";
defineOptions({ inheritAttrs: false });
// class goes on the field; every other attribute (required, name, autocomplete, aria-*) on the input.
const attrs = useAttrs();
const inputAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true },
  options: { type: Array, default: () => [] }, modelValue: { type: [String, Array], default: undefined }, multiple: Boolean,
  filter: { type: Boolean, default: true }, loading: Boolean, hint: String, error: String, placeholder: String, texts: Object, name: { type: String, default: undefined } });
const emit = defineEmits(["update:modelValue", "search"]);
const el = ref(null);
const t = computed(() => ({ ...COMBOBOX_TEXTS, ...props.texts }));
const values = computed(() => (props.multiple ? props.modelValue ?? [] : []));
const labelOf = v => props.options.find(o => o.value === v)?.label ?? v;
const single = computed(() => (props.multiple || !props.modelValue ? "" : labelOf(props.modelValue)));
const described = computed(() => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
let ctl;
const refresh = () => ctl?.refresh(props.modelValue);
onMounted(() => { ctl = createCombobox(el.value, { onSearch: q => emit("search", q),
  // Refreshed also when the app keeps its value, so the field shows that value and not the one picked.
  onChange: v => { emit("update:modelValue", v); nextTick(refresh); } }); refresh(); });
onUpdated(refresh);
onBeforeUnmount(() => ctl?.destroy());
</script>

<template>
  <div ref="el" :class="['jn-field', 'jn-combobox', attrs.class]" :data-value="multiple ? undefined : (modelValue ?? '')"
    :data-label="multiple || !modelValue ? undefined : single" :data-multiple="multiple ? '' : undefined"
    :data-filter="filter ? undefined : 'off'" :data-name="multiple ? name : undefined" :data-text-results="texts ? t.results : undefined" :data-text-one="texts ? t.one : undefined"
    :data-text-none="texts ? t.none : undefined" :data-text-loading="texts ? t.loading : undefined" :data-text-remove="texts ? t.remove : undefined" :data-text-removed="texts ? t.removed : undefined">
    <label class="jn-field__label" :id="`${id}-label`" :for="id">{{ label }}</label>
    <ul v-if="multiple" class="jn-combobox__chosen" :aria-labelledby="`${id}-label`">
      <li v-for="v in values" :key="v"><button type="button" class="jn-combobox__chip" :data-value="v" :aria-label="fill(t.remove, { label: labelOf(v) })">{{ labelOf(v) }}<span class="jn-combobox__x" aria-hidden="true"></span></button><input v-if="name" type="hidden" :name="name" :value="v" :disabled="attrs.disabled" :form="attrs.form"></li>
    </ul>
    <input v-if="name && !multiple" class="jn-combobox__value" type="hidden" :name="name" :value.attr="modelValue ?? ''" :disabled="attrs.disabled" :form="attrs.form">
    <div class="jn-combobox__box">
    <input v-bind="inputAttrs" :id="id" class="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
      :aria-controls="`${id}-list`" aria-autocomplete="list" autocomplete="off" :placeholder="placeholder"
      :value.attr="single" :aria-describedby="described" :aria-invalid="error ? 'true' : undefined">
    <div class="jn-combobox__popup" hidden>
      <ul :id="`${id}-list`" class="jn-combobox__list" role="listbox" :aria-labelledby="`${id}-label`"
        :aria-multiselectable="multiple ? 'true' : undefined" :aria-busy="loading ? 'true' : undefined">
        <li v-for="(o, i) in options" :key="o.value" :id="`${id}-opt-${i}`" class="jn-combobox__option" role="option" :data-value="o.value"
          :aria-selected="multiple && values.includes(o.value) ? 'true' : 'false'">{{ o.label }}</li>
      </ul>
      <p class="jn-combobox__note" aria-hidden="true" hidden></p>
    </div>
    </div>
    <p class="jn-combobox__status jn-sr" role="status"></p>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
