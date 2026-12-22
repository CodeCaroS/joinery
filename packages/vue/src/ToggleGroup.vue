<script setup>
// ToggleGroup: a toolbar of toggle buttons that are each on or off (Bold, Italic, Underline). label names
// the toolbar. items: [{ value, label }], with { separator: true } between groups. v-model holds the array
// of pressed values. The toolbar is one Tab stop; the arrow keys move between its buttons.
// One choice out of several is a SegmentedControl (or radio buttons in a form), not this.
import { computed, ref } from "vue";
import { toggleItemFromKey, toggleValue, tabStop } from "@codecaros/joinery-core/behaviors/toggle-group.js";
import { IconText } from "./icon-text.js";
const props = defineProps({
  label: { type: String, required: true },
  items: { type: Array, required: true },
  modelValue: { type: Array, default: undefined },
});
const emit = defineEmits(["update:modelValue"]);
const own = ref(props.modelValue ?? []);
const focused = ref();
// With v-model the parent holds the state (a change it refuses stays unpressed); without, the component does.
const pressed = computed(() => props.modelValue ?? own.value);
const order = computed(() => props.items.filter(i => !i.separator).map(i => i.value));
const stop = computed(() => tabStop(props.items, focused.value));
const toggle = item => { const next = toggleValue(pressed.value, item, order.value); own.value = next; emit("update:modelValue", next); };
const onKeydown = event => {
  const item = toggleItemFromKey(event, event.currentTarget);
  if (!item) return;
  focused.value = item.dataset.value;
  item.focus();
};
</script>

<template>
  <div class="jn-toggle-group" role="toolbar" :aria-label="label" @keydown="onKeydown">
    <template v-for="(item, i) in items" :key="item.separator ? `separator-${i}` : item.value">
      <div v-if="item.separator" class="jn-separator jn-separator--vertical" role="separator" aria-orientation="vertical"></div>
      <button v-else type="button" class="jn-toggle-group__item" :data-value="item.value"
        :aria-pressed="pressed.includes(item.value) ? 'true' : 'false'" :tabindex="item.value === stop ? 0 : -1"
        @focus="focused = item.value" @click="toggle(item.value)"><IconText :icons="item">{{ item.label }}</IconText></button>
    </template>
  </div>
</template>
