<script setup>
// Color mode (light, dark, system) and theme, applied to the page at once and remembered.
// themes: [{ value, label }], the first is the default; one theme hides the theme choice.
// Emits "change" with { theme, scheme } after each pick.
import { computed, onMounted, reactive } from "vue";
import { applyTheme, DEFAULT_THEMES, readTheme, saveTheme, STORAGE_KEY } from "@codecaros/joinery-core/behaviors/theme-store.js";
import SegmentedControl from "./SegmentedControl.vue";

const props = defineProps({
  themes: { type: Array, default: () => DEFAULT_THEMES },
  labels: { type: Object, default: () => ({}) },
  storageKey: { type: String, default: STORAGE_KEY },
});
const emit = defineEmits(["change"]);
const text = computed(() => ({ scheme: "Color mode", light: "Light", dark: "Dark", system: "System", theme: "Theme", ...props.labels }));
const schemes = computed(() => ["light", "dark", "system"].map(value => ({ value, label: text.value[value] })));
const choice = reactive({ theme: props.themes[0].value, scheme: "system" });

// The stored choice is read after mount, so server and first client render agree.
onMounted(() => {
  Object.assign(choice, readTheme({ key: props.storageKey, themes: props.themes.map(t => t.value) }));
  applyTheme(choice);
});
function pick(part) {
  Object.assign(choice, part);
  const next = { theme: choice.theme, scheme: choice.scheme };
  saveTheme(next, { key: props.storageKey });
  applyTheme(next);
  emit("change", next);
}
</script>

<template>
  <div class="jn-theme-switch" :data-storage-key="storageKey !== STORAGE_KEY ? storageKey : undefined">
    <SegmentedControl :label="text.scheme" :options="schemes" :model-value="choice.scheme" @update:model-value="scheme => pick({ scheme })" />
    <SegmentedControl v-if="themes.length > 1" :label="text.theme" :options="themes" :model-value="choice.theme" @update:model-value="theme => pick({ theme })" />
  </div>
</template>
