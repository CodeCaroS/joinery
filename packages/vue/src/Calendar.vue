<script setup>
// Calendar: one month of days to choose one (APG date picker grid). v-model holds the chosen ISO day
// ("2026-03-12"). month ("2026-03") is shown when no day is chosen; today marks the day (pass it from the app,
// so the server and the browser agree). min and max limit the choice, disabled lists days that cannot be
// chosen, marked lists days that carry something (a dot, read as "has entries"). Arrow keys move by day and
// week, Home and End to the week's ends, PageUp and PageDown by month (Shift: year); @month gets each month
// shown. The data attributes on the root carry the same settings for enhance.js.
import { computed, nextTick, ref, watch } from "vue";
import { CALENDAR_TEXTS, DAY_NAMES, MONTH_NAMES, addMonths, calendarMonth, clampDay, dayFromEvent, focusDay, startDay, weekdayOrder } from "@codecaros/joinery-core/behaviors/calendar.js";
const props = defineProps({
  modelValue: { type: String, default: undefined }, month: String, today: String, min: String, max: String,
  marked: { type: Array, default: () => [] }, disabled: { type: Array, default: () => [] }, weekStart: { type: Number, default: 1 },
  monthNames: { type: Array, default: () => MONTH_NAMES }, dayNames: { type: Array, default: () => DAY_NAMES },
  texts: { type: Object, default: undefined },
});
const emit = defineEmits(["update:modelValue", "month"]);
const t = computed(() => ({ ...CALENDAR_TEXTS, ...props.texts }));
const own = ref(props.modelValue);
const active = ref(startDay({ value: props.modelValue, month: props.month, today: props.today, min: props.min, max: props.max }));
const grid = ref(null);
watch(() => props.modelValue, v => { if (v !== undefined) own.value = v; if (v) active.value = clampDay(v, props.min, props.max); });
watch(() => active.value.slice(0, 7), month => emit("month", month));
const view = computed(() => calendarMonth({ active: active.value, value: own.value, today: props.today, min: props.min, max: props.max, marked: props.marked,
  disabled: props.disabled, weekStart: props.weekStart, monthNames: props.monthNames, markedLabel: t.value.marked }));
const days = computed(() => weekdayOrder(props.weekStart, props.dayNames));
const move = async (to, focus) => { active.value = clampDay(to, props.min, props.max); if (focus) { await nextTick(); focusDay(grid.value, active.value); } };
const onKeydown = event => { const to = dayFromEvent(event, event.currentTarget, "rows"); if (to) move(to, true); };
const choose = cell => {
  if (cell.disabled) return;
  active.value = cell.date;
  if (cell.date === own.value) return;
  own.value = cell.date;
  emit("update:modelValue", cell.date);
};
</script>

<template>
  <div class="jn-calendar" :data-value="own || undefined" :data-today="today" :data-min="min" :data-max="max"
    :data-marked-days="marked.length ? marked.join(' ') : undefined" :data-disabled-days="disabled.length ? disabled.join(' ') : undefined"
    :data-month-names="monthNames !== MONTH_NAMES ? monthNames.join('|') : undefined" :data-marked-label="t.marked !== CALENDAR_TEXTS.marked ? t.marked : undefined">
    <div class="jn-calendar__nav">
      <button type="button" class="jn-calendar__step" data-step="-1" :aria-label="t.previous" :aria-disabled="view.previous ? undefined : 'true'" @click="view.previous && move(addMonths(active, -1), false)"><span class="jn-calendar__chevron" aria-hidden="true"></span></button>
      <div class="jn-calendar__title" aria-live="polite">{{ view.title }}</div>
      <button type="button" class="jn-calendar__step" data-step="1" :aria-label="t.next" :aria-disabled="view.next ? undefined : 'true'" @click="view.next && move(addMonths(active, 1), false)"><span class="jn-calendar__chevron" aria-hidden="true"></span></button>
    </div>
    <table ref="grid" role="grid" :aria-label="view.title" class="jn-calendar__grid" :data-week-start="weekStart" @keydown="onKeydown">
      <thead><tr><th v-for="name in days" :key="name" scope="col" :abbr="name" class="jn-calendar__weekday">{{ name.slice(0, 2) }}</th></tr></thead>
      <tbody>
        <tr v-for="row in view.rows" :key="row.find(Boolean).date">
          <td v-for="(cell, i) in row" :key="i" class="jn-calendar__slot" :aria-selected="cell?.selected ? 'true' : undefined"><button v-if="cell" type="button" class="jn-calendar__day" :data-date="cell.date" :tabindex="cell.stop ? 0 : -1" :aria-label="cell.label" :aria-pressed="cell.selected ? 'true' : undefined"
            :aria-current="cell.today ? 'date' : undefined" :aria-disabled="cell.disabled ? 'true' : undefined"
            :data-marked="cell.marked ? '' : undefined" @click="choose(cell)">{{ cell.day }}</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
