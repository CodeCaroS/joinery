<script setup>
// Autocomplete: a text field that suggests completions (places, earlier searches) while people may keep
// their own text (APG combobox with list autocomplete). suggestions: strings. v-model: the text, updated as
// it is typed and when a suggestion is taken. Arrow keys move through the suggestions, Enter or a tap takes
// one, Escape closes the list and keeps the text; the part that matches is marked. For a choice from a fixed
// list, use Combobox; for addresses and e-mail, a TextField with the browser's own autocomplete.
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useAttrs } from "vue";
import { createCombobox, AUTOCOMPLETE_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
defineOptions({ inheritAttrs: false });
// class goes on the field; every other attribute (required, name, aria-*) on the input.
const attrs = useAttrs();
const inputAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true },
  suggestions: { type: Array, default: () => [] }, modelValue: { type: String, default: "" },
  filter: { type: Boolean, default: true }, loading: Boolean, hint: String, error: String, placeholder: String, texts: Object });
const emit = defineEmits(["update:modelValue"]);
const el = ref(null);
const t = computed(() => ({ ...AUTOCOMPLETE_TEXTS, ...props.texts }));
const described = computed(() => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
let ctl;
onMounted(() => { ctl = createCombobox(el.value, { onChange: v => emit("update:modelValue", v) }); ctl.refresh(props.modelValue); });
onUpdated(() => ctl?.refresh(props.modelValue));
onBeforeUnmount(() => ctl?.destroy());
</script>

<template>
  <div ref="el" :class="['jn-field', 'jn-combobox', 'jn-autocomplete', attrs.class]" data-free="" :data-value="modelValue ?? ''"
    :data-filter="filter ? undefined : 'off'" :data-text-results="t.results" :data-text-one="t.one" :data-text-none="t.none" :data-text-loading="t.loading">
    <label class="jn-field__label" :id="`${id}-label`" :for="id">{{ label }}</label>
    <div class="jn-combobox__box">
    <input v-bind="inputAttrs" :id="id" class="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
      :aria-controls="`${id}-list`" aria-autocomplete="list" autocomplete="off" :placeholder="placeholder"
      :value.attr="modelValue ?? ''" :aria-describedby="described" :aria-invalid="error ? 'true' : undefined">
    <div class="jn-combobox__popup" hidden>
      <ul :id="`${id}-list`" class="jn-combobox__list" role="listbox" :aria-labelledby="`${id}-label`" :aria-busy="loading ? 'true' : undefined">
        <li v-for="(s, i) in suggestions" :key="i" :id="`${id}-opt-${i}`" class="jn-combobox__option" role="option" :data-value="s" aria-selected="false">{{ s }}</li>
      </ul>
      <p class="jn-combobox__note" aria-hidden="true" hidden></p>
    </div>
    </div>
    <p class="jn-combobox__status jn-sr" role="status"></p>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
