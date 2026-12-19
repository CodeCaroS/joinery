<script setup>
// List group: heading (level 2 to 4) with the number of items, the rows (default slot: ListRow), and with moreHref a
// link to all of them when only some are shown.
import { computed } from "vue";
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
const props = defineProps({ title: { type: String, required: true }, count: Number, level: { type: Number, default: 2 },
  moreHref: String, moreLabel: { type: String, default: "Show all" } });
const h = computed(() => `h${Math.min(4, Math.max(2, Number(props.level) || 2))}`);
const hasCount = computed(() => props.count !== undefined && props.count !== null);
</script>

<template>
  <section class="jn-group">
    <component :is="h" class="jn-group__title">{{ title }} <span v-if="hasCount" class="jn-group__count">{{ count }}</span></component>
    <ul class="jn-group__list"><slot /></ul>
    <a v-if="moreHref" class="jn-group__more" :href="safeHref(moreHref)">{{ hasCount ? `${moreLabel} ${count}` : moreLabel }}</a>
  </section>
</template>
