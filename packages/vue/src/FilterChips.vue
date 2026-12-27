<script setup>
// Filter chips: toggle buttons (aria-pressed) that narrow a list. options: [{ value, label, count? }];
// v-model: the chosen values, as an array in the order of the options. Past visible options the rest
// fold behind "Show n more"; a chosen chip never folds away. texts: { more, less }.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { CHIP_TEXTS, fill, folded, keepChipsFocus, toggleValue } from "@codecaros/joinery-core/behaviors/chips.js";
import { IconText } from "./icon-text.js";
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true },
  options: { type: Array, required: true }, modelValue: { type: Array, default: () => [] },
  visible: { type: Number, default: Infinity }, texts: Object });
const emit = defineEmits(["update:modelValue"]);
const t = computed(() => ({ ...CHIP_TEXTS, ...props.texts }));
const expanded = ref(false);
const keep = ref(null);
const fold = computed(() => folded(props.options, props.modelValue, props.visible, expanded.value, keep.value));
const el = ref(null);
let stop;
onMounted(() => { stop = keepChipsFocus(el.value); });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <div ref="el" class="jn-chips" role="group" :aria-labelledby="`${id}-label`" :data-visible="Number.isFinite(visible) ? visible : undefined">
    <span class="jn-chips__label" :id="`${id}-label`">{{ label }}</span>
    <ul class="jn-chips__list" :id="`${id}-list`">
      <li v-for="(o, i) in options" :key="o.value" :hidden="fold.hidden[i] || undefined">
        <button type="button" class="jn-chip" :aria-pressed="modelValue.includes(o.value) ? 'true' : 'false'" :data-value="o.value"
          @click="keep = o.value; emit('update:modelValue', toggleValue(options, modelValue, o.value))">
          <span class="jn-chip__label"><IconText :icons="o">{{ o.label }}</IconText></span>
          <span v-if="o.count !== undefined" class="jn-chip__count">{{ o.count }}</span>
        </button>
      </li>
    </ul>
    <button v-if="fold.foldable && (fold.count > 0 || expanded)" type="button" class="jn-button jn-button--quiet jn-button--small jn-chips__more"
      :aria-expanded="expanded ? 'true' : 'false'" :aria-controls="`${id}-list`" :data-more="t.more" :data-less="t.less"
      @click="keep = null; expanded = !expanded"><span class="jn-button__label">{{ expanded ? t.less : fill(t.more, { n: fold.count }) }}</span></button>
  </div>
</template>
