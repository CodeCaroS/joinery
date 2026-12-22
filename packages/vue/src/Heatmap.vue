<script setup>
// Heatmap: a table of cells whose level shows as a dot that grows with it, so it reads without color; each
// cell is named with its row, column and level ("12 March 2026: Read"). Without a preset, rows and
// columns are free labels and values are keyed "row/column". A preset lays out time: year (weekdays × weeks),
// month (a calendar page), week (days × hours), day (hours × quarter hours) or years (years × months); see
// heatmap.js for their keys. levels names 2 to 5 levels, the first meaning nothing. One Tab stop, arrow keys
// inside. selectable makes the cells buttons, and @select gets the key of the one clicked; without it they are
// images to read, so nobody meets hundreds of buttons that do nothing. current marks a cell (today, this hour) and is the first
// Tab stop; the grid scrolls to it on a phone.
import { computed, onMounted, ref, watch } from "vue";
import { DAY_NAMES, MONTH_NAMES } from "@codecaros/joinery-core/behaviors/calendar.js";
import { focusCell, heatmapFromEvent, heatmapLayout, heatmapLevel, heatmapStop, revealCell } from "@codecaros/joinery-core/behaviors/heatmap.js";
const props = defineProps({
  label: { type: String, required: true }, preset: String, values: { type: Object, default: () => ({}) },
  levels: { type: Array, default: () => ["Nothing", "Done"] }, current: String, year: Number, month: String, date: String,
  fromYear: Number, toYear: Number, start: String, end: String, rows: { type: Array, default: () => [] }, columns: { type: Array, default: () => [] },
  weekStart: { type: Number, default: 1 }, monthNames: { type: Array, default: () => MONTH_NAMES }, dayNames: { type: Array, default: () => DAY_NAMES },
  selectable: { type: Boolean, default: false },
});
const emit = defineEmits(["select"]);
const scroller = ref(null);
const layout = computed(() => heatmapLayout(props));
const stop = computed(() => heatmapStop(layout.value, props.current));
const level = key => heatmapLevel(props.values[key], props.levels.length);
onMounted(() => revealCell(scroller.value, stop.value));
watch(stop, value => revealCell(scroller.value, value), { flush: "post" });
const onKeydown = event => {
  const next = heatmapFromEvent(event, event.currentTarget, layout.value);
  if (next) focusCell(event.currentTarget, next);
};
</script>

<template>
  <div class="jn-heatmap" :data-steps="levels.length">
    <div ref="scroller" class="jn-heatmap__scroll">
      <table role="grid" class="jn-heatmap__grid" :data-nav="layout.nav" :data-week-start="weekStart" @keydown="onKeydown">
        <caption class="jn-heatmap__caption"><span class="jn-heatmap__title">{{ layout.caption }}</span></caption>
        <thead>
          <tr><td class="jn-heatmap__corner"></td><th v-for="(h, i) in layout.head" :key="i" scope="col" :colspan="h.span" class="jn-heatmap__column">{{ h.label }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in layout.rows" :key="r">
            <th scope="row" class="jn-heatmap__row">{{ row.label }}</th>
            <td v-for="(cell, c) in row.cells" :key="c" class="jn-heatmap__slot"><component :is="selectable ? 'button' : 'span'" v-if="cell" :type="selectable ? 'button' : undefined" :role="selectable ? undefined : 'img'" class="jn-heatmap__cell" :data-key="cell.key" :data-level="level(cell.key)" :tabindex="cell.key === stop ? 0 : -1"
              :aria-label="`${cell.label}: ${levels[level(cell.key)]}`" :aria-current="cell.key === current ? layout.current : undefined"
              @click="selectable && emit('select', cell.key)"><span class="jn-heatmap__dot" aria-hidden="true"></span></component></td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="jn-heatmap__legend"><li v-for="(name, i) in levels" :key="i" class="jn-heatmap__key"><span class="jn-heatmap__swatch" :data-level="i" aria-hidden="true"><span class="jn-heatmap__dot"></span></span>{{ name }}</li></ul>
  </div>
</template>
