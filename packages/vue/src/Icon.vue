<script setup>
// Icon: one of the recommended icons (Solar Linear, CC BY 4.0) or what setIcons() put in its place, drawn in the
// text color and sized in em. Without label it is decoration (aria-hidden), for an icon next to words. With
// label it is an image with that name, for an icon that stands alone. optical nudges a one-sided glyph (play,
// arrow) to look centered.
import { computed } from "vue";
import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
const props = defineProps({ name: { type: String, required: true }, label: String, optical: Boolean });
const drawing = computed(() => iconDrawing(props.name));
</script>

<template>
  <i v-if="drawing?.className" :class="[drawing.className, optical && 'jn-icon--optical']"
    :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'"></i>
  <svg v-else-if="drawing" :class="['jn-icon', drawing.filled && 'jn-icon--filled', optical && 'jn-icon--optical']" :viewBox="drawing.viewBox" focusable="false"
    :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'"><path v-for="(d, i) in drawing.paths" :key="i" :d="d" /></svg>
</template>
