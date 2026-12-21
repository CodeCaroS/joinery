<script setup>
// LineChart: one line over time, with the lowest and highest value and the first and last label written at
// its edges. title names the figure; summary is required and says what the line shows, since the picture
// is hidden from screen readers. points: [{ label, value }] in order. The values are also in a table behind
// "Show data" (dataLabel), headed by labelHeader and valueHeader. min and max fix the range; unit follows the values.
import { computed } from "vue";
import { linePoints, lineRange } from "@codecaros/joinery-core/behaviors/chart.js";
const props = defineProps({
  title: { type: String, required: true }, summary: { type: String, required: true }, points: { type: Array, required: true },
  min: Number, max: Number, unit: String,
  labelHeader: { type: String, default: "When" }, valueHeader: { type: String, default: "Value" }, dataLabel: { type: String, default: "Show data" },
});
const values = computed(() => props.points.map(p => p.value));
const range = computed(() => lineRange(values.value, { min: props.min, max: props.max }));
const line = computed(() => linePoints(values.value, { min: props.min, max: props.max }));
const show = v => (props.unit ? `${v} ${props.unit}` : String(v));
</script>

<template>
  <figure v-if="points.length" class="jn-chart jn-chart--line">
    <figcaption class="jn-chart__title">{{ title }}</figcaption>
    <p class="jn-chart__summary">{{ summary }}</p>
    <div class="jn-chart__plot" aria-hidden="true">
      <span class="jn-chart__top">{{ show(range.max) }}</span>
      <svg class="jn-chart__svg" viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false"><polyline class="jn-chart__line" :points="line"></polyline></svg>
      <span class="jn-chart__bottom">{{ show(range.min) }}</span>
      <span class="jn-chart__start">{{ points[0]?.label }}</span>
      <span class="jn-chart__end">{{ points.at(-1)?.label }}</span>
    </div>
    <details class="jn-chart__data">
      <summary>{{ dataLabel }}</summary>
      <table class="jn-chart__table">
        <thead><tr><th scope="col">{{ labelHeader }}</th><th scope="col">{{ valueHeader }}</th></tr></thead>
        <tbody><tr v-for="(p, i) in points" :key="i"><th scope="row">{{ p.label }}</th><td>{{ show(p.value) }}</td></tr></tbody>
      </table>
    </details>
  </figure>
</template>
