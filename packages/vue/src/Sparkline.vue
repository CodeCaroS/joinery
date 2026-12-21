<script setup>
// Sparkline: a word-sized line beside a number (in a StatTile, a table cell), showing the trend and nothing
// else: no axes, no values. label says the trend in words; screen readers hear it, the line is hidden.
import { computed } from "vue";
import { linePoints } from "@codecaros/joinery-core/behaviors/chart.js";
const props = defineProps({ values: { type: Array, required: true }, label: { type: String, required: true } });
const line = computed(() => linePoints(props.values, { height: 24 }));
</script>

<template>
  <span v-if="values.length" class="jn-sparkline"><svg class="jn-sparkline__svg" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polyline class="jn-sparkline__line" :points="line"></polyline></svg><span class="jn-sr">{{ label }}</span></span>
</template>
