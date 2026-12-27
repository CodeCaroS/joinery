<script setup>
// Table for data people compare across rows. columns: [{ key, label, numeric?, sortable? }]; rows: objects
// keyed by column. The first column (or rowHeader) heads each row. sort: { key, direction } to start with;
// pressing a sortable header sorts by it and emits "sort" with { key, direction }. The wrapper is a
// focusable region named by the caption that scrolls sideways when the table is wider than the screen.
import { computed, ref } from "vue";
import { cellText, nextDirection, sortRows } from "@codecaros/joinery-core/behaviors/table.js";
const props = defineProps({ id: { type: String, required: true }, caption: { type: String, required: true },
  columns: { type: Array, required: true }, rows: { type: Array, required: true }, rowHeader: String, sort: Object,
  density: { type: String, default: "default" }, stack: { type: Boolean, default: false },
  stickyHeader: Boolean, stickyColumn: Boolean });
const emit = defineEmits(["sort"]);
const current = ref(props.sort ?? null);
const head = computed(() => props.rowHeader ?? props.columns[0]?.key);
const shown = computed(() => sortRows(props.rows, props.columns.find(c => c.key === current.value?.key), current.value?.direction));
function press(key) {
  const next = { key, direction: nextDirection(current.value, key) };
  current.value = next;
  emit("sort", next);
}
</script>

<template>
  <div :class="['jn-table', density !== 'default' && `jn-table--${density}`, stack && 'jn-table--stack', stickyHeader && 'jn-table--sticky-header', stickyColumn && 'jn-table--sticky-column']" role="region" :aria-labelledby="`${id}-caption`" tabindex="0">
    <table class="jn-table__table" :id="id" :role="stack ? 'table' : undefined">
      <caption class="jn-table__caption" :id="`${id}-caption`">{{ caption }}</caption>
      <thead :role="stack ? 'rowgroup' : undefined">
        <tr :role="stack ? 'row' : undefined">
          <th v-for="c in columns" :key="c.key" scope="col" :role="stack ? 'columnheader' : undefined" :class="['jn-table__head', c.numeric && 'jn-table__head--numeric']"
            :aria-sort="c.sortable && current?.key === c.key ? current.direction : undefined">
            <button v-if="c.sortable" type="button" class="jn-table__sort" :data-key="c.key" @click="press(c.key)">{{ c.label }}<span class="jn-table__arrow" aria-hidden="true"></span></button>
            <template v-else>{{ c.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody :role="stack ? 'rowgroup' : undefined">
        <tr v-for="(row, i) in shown" :key="row.id ?? i" :role="stack ? 'row' : undefined">
          <template v-for="c in columns" :key="c.key">
            <th v-if="c.key === head" scope="row" :role="stack ? 'rowheader' : undefined" :class="['jn-table__cell', 'jn-table__cell--row', c.numeric && 'jn-table__cell--numeric']">{{ cellText(row[c.key]) }}</th>
            <td v-else :role="stack ? 'cell' : undefined" :data-label="stack ? c.label : undefined" :class="['jn-table__cell', c.numeric && 'jn-table__cell--numeric']">{{ cellText(row[c.key]) }}</td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
