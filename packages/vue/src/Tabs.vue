<script setup>
// Tabs (APG tabs pattern): panels of one page, one shown at a time. id prefixes the tab and panel ids; label
// names the tab list. tabs: [{ value, label, content }]; content is the panel's text, or the scoped slot
// "panel" ({ tab }) renders richer content. v-model holds the selected tab (the first by default).
// activation "automatic" selects as the arrow keys move, "manual" only on Enter, Space or a click.
// Every panel stays in the page, hidden when not selected. Tab values become part of ids: keep them id-safe.
import { computed, ref, watch } from "vue";
import { tabFromKey } from "@codecaros/joinery-core/behaviors/tabs.js";
import { IconText } from "./icon-text.js";
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  tabs: { type: Array, required: true },
  modelValue: { type: String, default: undefined },
  activation: { type: String, default: "automatic" },
});
const emit = defineEmits(["update:modelValue"]);
const own = ref(props.modelValue ?? props.tabs[0]?.value);
watch(() => props.modelValue, v => { if (v !== undefined) own.value = v; });
// A selection that is not (or no longer) among the tabs falls back to the first, so one tab stays reachable.
const selected = computed(() => (props.tabs.some(t => t.value === own.value) ? own.value : props.tabs[0]?.value));
const select = next => { if (next === selected.value) return; own.value = next; emit("update:modelValue", next); };
const onKeydown = event => {
  const tab = tabFromKey(event, event.currentTarget);
  if (!tab) return;
  tab.focus();
  if (props.activation === "automatic") select(tab.dataset.value);
};
</script>

<template>
  <div class="jn-tabs" :data-activation="activation === 'manual' ? 'manual' : undefined">
    <div class="jn-tabs__list" role="tablist" :aria-label="label" @keydown="onKeydown">
      <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" class="jn-tabs__tab" :id="`${id}-tab-${tab.value}`"
        :data-value="tab.value" :aria-selected="tab.value === selected ? 'true' : 'false'" :aria-controls="`${id}-panel-${tab.value}`"
        :tabindex="tab.value === selected ? 0 : -1" @click="select(tab.value)"><IconText :icons="tab">{{ tab.label }}</IconText></button>
    </div>
    <div v-for="tab in tabs" :key="tab.value" class="jn-tabs__panel" :data-label="tab.label" role="tabpanel" :id="`${id}-panel-${tab.value}`"
      :aria-labelledby="`${id}-tab-${tab.value}`" tabindex="0" :hidden="tab.value !== selected">
      <slot name="panel" :tab="tab">{{ tab.content }}</slot>
    </div>
  </div>
</template>
