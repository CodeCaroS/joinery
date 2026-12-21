<script setup>
// LineChart: one line over time, with the lowest and highest value and the first and last label written at
// its edges. title names the figure; summary is required and says what the line shows, since the picture
// is hidden from screen readers. points: [{ label, value }] in order. The values are also in a table behind
// "Show data" (dataLabel), headed by labelHeader and valueHeader. min and max fix the range; unit follows the values.
import { computed, onBeforeUnmount, onMounted, onUpdated, ref } from "vue";
import { createLineChart, linePoints, lineRange } from "@codecaros/joinery-core/behaviors/chart.js";
const props = defineProps({
  title: { type: String, required: true }, summary: { type: String, required: true }, points: { type: Array, required: true },
  min: Number, max: Number, unit: String,
  labelHeader: { type: String, default: "When" }, valueHeader: { type: String, default: "Value" }, dataLabel: { type: String, default: "Show data" },
});
const values = computed(() => props.points.map(p => p.value));
const range = computed(() => lineRange(values.value, { min: props.min, max: props.max }));
const line = computed(() => linePoints(values.value, { min: props.min, max: props.max }));
const show = v => (props.unit ? `${v} ${props.unit}` : String(v));
// The points one at a time: one Tab stop, arrow keys, pointing or tapping show a tooltip with label and value.
const el = ref(null);
let ctl;
onMounted(() => { if (el.value) ctl = createLineChart(el.value); });
onUpdated(() => { if (!ctl && el.value) ctl = createLineChart(el.value); else ctl?.refresh(); });
onBeforeUnmount(() => ctl?.destroy());
</script>

<template>
  <figure v-if="points.length" ref="el" class="jn-chart jn-chart--line">
    <figcaption class="jn-chart__title">{{ title }}</figcaption>
    <p class="jn-chart__summary">{{ summary }}</p>
    <div class="jn-chart__plot">
      <span class="jn-chart__top" aria-hidden="true">{{ show(range.max) }}</span>
      <svg class="jn-chart__svg" viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false" aria-hidden="true"><polyline class="jn-chart__line" :points="line"></polyline><line class="jn-chart__guide" x1="0" y1="0" x2="0" y2="40"></line><line class="jn-chart__dot" x1="0" y1="0" x2="0" y2="0"></line></svg>
      <span class="jn-chart__bottom" aria-hidden="true">{{ show(range.min) }}</span>
      <span class="jn-chart__start" aria-hidden="true">{{ points[0]?.label }}</span>
      <span class="jn-chart__end" aria-hidden="true">{{ points.at(-1)?.label }}</span>
      <div class="jn-chart__track" role="slider" tabindex="0" :aria-label="title" aria-valuemin="0" :aria-valuemax="points.length - 1"
        :aria-valuenow="points.length - 1" :aria-valuetext="`${points.at(-1).label}: ${show(points.at(-1).value)}`"></div>
      <span class="jn-chart__tip" aria-hidden="true"></span>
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
