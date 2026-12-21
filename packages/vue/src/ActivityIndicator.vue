<script setup>
// Activity indicator: a small glyph that says whether something is waiting, running, done or failed. Each
// state has its own shape and a name. label shows the name as text; without it the glyph is an image named
// from names. It announces nothing itself: use StatusMessage for changes, aria-busy on the working region.
import { computed } from "vue";
import { activityGlyph, ACTIVITY_NAMES } from "@codecaros/joinery-core/behaviors/activity.js";
const props = defineProps({
  state: { type: String, default: "neutral" },
  label: { type: String, default: undefined },
  names: { type: Object, default: undefined },
});
const shown = computed(() => props.label != null && props.label !== "");
const name = computed(() => shown.value ? props.label : { ...ACTIVITY_NAMES, ...props.names }[props.state] ?? ACTIVITY_NAMES.neutral);
</script>

<template>
  <span :class="['jn-activity', `jn-activity--${state}`]" :role="shown ? undefined : 'img'" :aria-label="shown ? undefined : name">
    <svg class="jn-activity__glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path :d="activityGlyph(state)" /></svg>
    <span v-if="shown" class="jn-activity__label">{{ label }}</span>
  </span>
</template>
