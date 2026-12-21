<script setup>
// Deprecated: use <Heatmap preset="year" :current="today">. YearHeatmap draws the same Heatmap, with today
// as its current day, and stays until 0.49 so apps can move over.
import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
import Heatmap from "./Heatmap.vue";
defineProps({
  label: { type: String, required: true }, values: { type: Object, default: () => ({}) }, levels: { type: Array, default: () => ["Nothing", "Done"] },
  today: String, year: Number, start: String, end: String, weekStart: { type: Number, default: 1 },
  monthNames: { type: Array, default: () => MONTH_NAMES }, dayNames: { type: Array, default: () => DAY_NAMES },
});
const emit = defineEmits(["select"]);
</script>

<template>
  <Heatmap preset="year" :label="label" :values="values" :levels="levels" :current="today" :year="year" :start="start" :end="end"
    :week-start="weekStart" :month-names="monthNames" :day-names="dayNames" @select="key => emit('select', key)" />
</template>
