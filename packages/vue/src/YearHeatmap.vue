<script setup>
// YearHeatmap: one cell per day of a year, a week per column, for habits and streaks. values maps ISO days
// ("2026-03-12") to a level, an index into levels (2 to 5 names, the first meaning nothing). A level shows as
// a dot that grows with it, so it reads without color; each day is a button named "12 March 2026: done".
// Arrow keys move by day and week, PageUp and PageDown by month; only one day is a Tab stop. @select gets
// the day clicked. today (ISO) marks the day and is the first Tab stop; the grid scrolls to it on a phone.
// start and end (ISO days within the year) show only part of it.
import { computed, onMounted, ref, watch } from "vue";
import { DAY_NAMES, MONTH_NAMES, dayFromEvent, dayLabel, focusDay, revealDay, weekdayOrder, yearWeeks } from "@codecaros/joinery-core/behaviors/calendar.js";
const props = defineProps({
  year: { type: Number, required: true }, label: { type: String, required: true }, values: { type: Object, default: () => ({}) },
  levels: { type: Array, default: () => ["Nothing", "Done"] }, today: String, weekStart: { type: Number, default: 1 }, start: String, end: String,
  monthNames: { type: Array, default: () => MONTH_NAMES }, dayNames: { type: Array, default: () => DAY_NAMES },
});
const emit = defineEmits(["select"]);
const scroller = ref(null);
const grid = computed(() => yearWeeks(props.year, props.weekStart, props.start, props.end));
const stop = computed(() => { const days = grid.value.weeks.flat().filter(Boolean); return days.includes(props.today) ? props.today : days[0]; });
const level = date => Math.max(0, Math.min(props.levels.length - 1, Math.trunc(Number(props.values[date] ?? 0)) || 0));
const days = computed(() => weekdayOrder(props.weekStart, props.dayNames));
onMounted(() => revealDay(scroller.value, stop.value));
watch(stop, value => revealDay(scroller.value, value), { flush: "post" });
const onKeydown = event => {
  const to = dayFromEvent(event, event.currentTarget, "columns");
  if (to) focusDay(event.currentTarget, to);
};
</script>

<template>
  <div class="jn-heatmap" :data-steps="levels.length">
    <div ref="scroller" class="jn-heatmap__scroll">
      <table role="grid" class="jn-heatmap__grid" :data-week-start="weekStart" @keydown="onKeydown">
        <caption class="jn-heatmap__caption">{{ `${label} ${year}` }}</caption>
        <thead>
          <tr><td class="jn-heatmap__corner"></td><th v-for="m in grid.months" :key="m.month" scope="col" :colspan="m.span" class="jn-heatmap__month">{{ monthNames[m.month - 1].slice(0, 3) }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="(name, row) in days" :key="name">
            <th scope="row" class="jn-heatmap__weekday">{{ name.slice(0, 3) }}</th>
            <td v-for="(week, col) in grid.weeks" :key="col" class="jn-heatmap__slot"><button v-if="week[row]" type="button" class="jn-heatmap__cell" :data-date="week[row]" :data-level="level(week[row])" :tabindex="week[row] === stop ? 0 : -1"
              :aria-label="`${dayLabel(week[row], monthNames)}: ${levels[level(week[row])]}`" :aria-current="week[row] === today ? 'date' : undefined"
              @click="emit('select', week[row])"><span class="jn-heatmap__dot" aria-hidden="true"></span></button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="jn-heatmap__legend"><li v-for="(name, i) in levels" :key="i" class="jn-heatmap__key"><span class="jn-heatmap__swatch" :data-level="i" aria-hidden="true"><span class="jn-heatmap__dot"></span></span>{{ name }}</li></ul>
  </div>
</template>
