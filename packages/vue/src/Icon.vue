<script setup>
// Icon: one of the recommended icons (Solar Linear, CC BY 4.0), drawn in the text color and sized in em.
// Without label it is decoration (aria-hidden), for an icon next to words. With label it is an image with
// that name, for an icon that stands alone. optical nudges a one-sided glyph (play, arrow) to look centered.
import { computed } from "vue";
import { ICON_PATHS } from "@codecaros/joinery-core/behaviors/icon-paths.js";
const props = defineProps({ name: { type: String, required: true }, label: String, optical: Boolean });
const paths = computed(() => ICON_PATHS[props.name]);
</script>

<template>
  <svg v-if="paths" :class="['jn-icon', optical && 'jn-icon--optical']" viewBox="0 0 24 24" focusable="false"
    :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'"><path v-for="(d, i) in paths" :key="i" :d="d" /></svg>
</template>
