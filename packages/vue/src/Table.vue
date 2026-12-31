<script setup>
// Table for data people compare across rows. columns: [{ key, label, numeric?, sortable? }]; rows: objects
// keyed by column. The first column (or rowHeader) heads each row. sort: { key, direction } to start with;
// pressing a sortable header sorts by it and emits "sort" with { key, direction }. The wrapper is a
// focusable region named by the caption that scrolls sideways when the table is wider than the screen.
// rowHref: the key of the field with a row's address; the row header is a link to it then. With @open (the
// address) a plain press stays on the page, so the app can show the row in a Drawer. current: the open row's address.
import { computed, getCurrentInstance, ref } from "vue";
import { cellText, nextDirection, opensHere, rowAddress, rowKeys, sortRows } from "@codecaros/joinery-core/behaviors/table.js";
import { AppLink } from "./app-link.js";
const props = defineProps({ id: { type: String, required: true }, caption: { type: String, required: true },
  columns: { type: Array, required: true }, rows: { type: Array, required: true }, rowHeader: String, sort: Object,
  density: { type: String, default: "default" }, stack: { type: Boolean, default: false },
  stickyHeader: Boolean, stickyColumn: Boolean,
  rowHref: String, current: String });
const emit = defineEmits(["sort", "open"]);
const self = getCurrentInstance();
const sorted = ref(props.sort ?? null);
const head = computed(() => props.rowHeader ?? props.columns[0]?.key);
const shown = computed(() => sortRows(props.rows, props.columns.find(c => c.key === sorted.value?.key), sorted.value?.direction));
function press(key) {
  const next = { key, direction: nextDirection(sorted.value, key) };
  sorted.value = next;
  emit("sort", next);
}
const keys = computed(() => rowKeys(shown.value, props.rowHref));
const hrefOf = row => rowAddress(row, props.rowHref);
// Listens on the way down: a router link would else go to the address before the app hears of the press.
function open(event, href) {
  if (!self.vnode.props?.onOpen || !opensHere(event)) return;
  event.preventDefault();
  emit("open", href);
}
</script>

<template>
  <div :class="['jn-table', density !== 'default' && `jn-table--${density}`, stack && 'jn-table--stack', stickyHeader && 'jn-table--sticky-header', stickyColumn && 'jn-table--sticky-column']" role="region" :aria-labelledby="`${id}-caption`" tabindex="0">
    <table class="jn-table__table" :id="id" :role="stack ? 'table' : undefined">
      <caption class="jn-table__caption" :id="`${id}-caption`">{{ caption }}</caption>
      <thead :role="stack ? 'rowgroup' : undefined">
        <tr :role="stack ? 'row' : undefined">
          <th v-for="c in columns" :key="c.key" scope="col" :role="stack ? 'columnheader' : undefined" :class="['jn-table__head', c.numeric && 'jn-table__head--numeric']"
            :aria-sort="c.sortable && sorted?.key === c.key ? sorted.direction : undefined">
            <button v-if="c.sortable" type="button" class="jn-table__sort" :data-key="c.key" @click="press(c.key)">{{ c.label }}<span class="jn-table__arrow" aria-hidden="true"></span></button>
            <template v-else>{{ c.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody :role="stack ? 'rowgroup' : undefined">
        <tr v-for="(row, i) in shown" :key="keys[i]" :role="stack ? 'row' : undefined">
          <template v-for="c in columns" :key="c.key">
            <th v-if="c.key === head" scope="row" :role="stack ? 'rowheader' : undefined" :class="['jn-table__cell', 'jn-table__cell--row', c.numeric && 'jn-table__cell--numeric']"><AppLink v-if="hrefOf(row)" class="jn-table__link" :href="hrefOf(row)" :aria-current="current === hrefOf(row) ? 'true' : undefined" @click.capture="open($event, hrefOf(row))">{{ cellText(row[c.key]) }}</AppLink><template v-else>{{ cellText(row[c.key]) }}</template></th>
            <td v-else :role="stack ? 'cell' : undefined" :data-label="stack ? c.label : undefined" :class="['jn-table__cell', c.numeric && 'jn-table__cell--numeric']">{{ cellText(row[c.key]) }}</td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
