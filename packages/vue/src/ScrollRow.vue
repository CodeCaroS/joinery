<script setup>
// ScrollRow: a titled row that scrolls sideways and snaps to its items. items are Card props (title level + 1);
// for cards with actions or anything else put <li> elements in the default slot instead. Two buttons, named
// after the row, move it by what is in view, and a count says where it is ({from}, {to} and {total}); both
// appear only when the items don't fit. id names the title.
import { onBeforeUnmount, onMounted, ref } from "vue";
import { createScrollRow } from "@codecaros/joinery-core/behaviors/scroll-row.js";
import Card from "./Card.vue";
defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, items: Array, level: { type: Number, default: 2 },
  prevLabel: { type: String, default: "Previous" }, nextLabel: { type: String, default: "Next" },
  countText: { type: String, default: "{from} to {to} of {total}" }, countOneText: { type: String, default: "{from} of {total}" } });
const root = ref(null);
let row;
onMounted(() => { row = createScrollRow(root.value); });
onBeforeUnmount(() => row?.destroy());
</script>

<template>
  <div ref="root" class="jn-scroll-row">
    <div class="jn-scroll-row__header">
      <component :is="`h${level}`" class="jn-scroll-row__title" :id="`${id}-title`">{{ title }}</component>
      <div class="jn-scroll-row__controls" :data-range="countText" :data-one="countOneText" hidden>
        <p class="jn-scroll-row__count"></p>
        <button type="button" class="jn-scroll-row__step" data-step="-1" :aria-label="`${prevLabel}: ${title}`"><span class="jn-scroll-row__chevron" aria-hidden="true"></span></button>
        <button type="button" class="jn-scroll-row__step" data-step="1" :aria-label="`${nextLabel}: ${title}`"><span class="jn-scroll-row__chevron" aria-hidden="true"></span></button>
      </div>
    </div>
    <div class="jn-scroll-row__track" role="region" :aria-labelledby="`${id}-title`" tabindex="0">
      <ul class="jn-scroll-row__list" role="list"><template v-if="items"><li v-for="item in items" :key="item.id"><Card v-bind="item" :level="level + 1" /></li></template><slot v-else /></ul>
    </div>
  </div>
</template>
