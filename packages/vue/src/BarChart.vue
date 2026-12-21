<script setup>
// BarChart: horizontal bars with the label and the value written beside each bar, so the chart reads as a
// list without the picture and needs no legend. title names the figure; summary says what to take away.
// data: [{ label, value }] in the order to show; max sets the full bar width (the largest value by
// default); unit follows every value. Values are shown as given: format them before passing them in.
import { computed } from "vue";
import { barLayout } from "@codecaros/joinery-core/behaviors/chart.js";
const props = defineProps({ title: { type: String, required: true }, summary: String, data: { type: Array, required: true }, max: Number, unit: String });
const rows = computed(() => barLayout(props.data, props.max));
</script>

<template>
  <figure v-if="data.length" class="jn-chart">
    <figcaption class="jn-chart__title">{{ title }}</figcaption>
    <p v-if="summary" class="jn-chart__summary">{{ summary }}</p>
    <ul class="jn-chart__bars" role="list">
      <li v-for="(row, i) in rows" :key="i" class="jn-chart__row">
        <span class="jn-chart__label">{{ row.label }}</span>
        <svg class="jn-chart__bar" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect :width="row.width" height="1"></rect></svg>
        <span class="jn-chart__value">{{ unit ? `${row.value} ${unit}` : String(row.value) }}</span>
      </li>
    </ul>
  </figure>
</template>
