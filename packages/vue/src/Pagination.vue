<script setup>
// Numbered pages. With href (a template like "?page={page}") pages are links; without it they are
// buttons and "change" carries the page number. The current page has aria-current="page".
import { computed } from "vue";
import { pageWindow, fill } from "@codecaros/joinery-core/behaviors/pages.js";
import { AppLink } from "./app-link.js";
import { ICON, IconText } from "./icon-text.js";
const TEXTS = { label: "Pages", previous: "Previous", next: "Next", page: "Page {page}", gap: "more pages" };
const props = defineProps({ page: { type: Number, default: 1 }, count: { type: Number, default: 1 }, href: String,
  around: { type: Number, default: 1 }, texts: Object, iconStart: ICON, iconEnd: ICON });
const emit = defineEmits(["change"]);
const t = computed(() => ({ ...TEXTS, ...props.texts }));
const items = computed(() => pageWindow(props.page, props.count, props.around).map((n, i) => (n === "gap" ? { gap: true, key: `gap${i}` } : { n, key: n })));
const off = n => n < 1 || n > props.count;
// A button at the end stays a button, so it keeps the focus when the last page is reached with it.
const go = n => { if (!off(n)) emit("change", n); };
const pageHref = n => fill(props.href, { page: n });
</script>

<template>
  <nav class="jn-pagination" :aria-label="t.label">
    <ul class="jn-pagination__list">
      <li>
        <span v-if="href && off(page - 1)" class="jn-pagination__link" role="link" aria-disabled="true"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart }">{{ t.previous }}</IconText></span>
        <AppLink v-else-if="href" class="jn-pagination__link" rel="prev" :href="pageHref(page - 1)"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart }">{{ t.previous }}</IconText></AppLink>
        <button v-else class="jn-pagination__link" type="button" :data-page="off(page - 1) ? undefined : page - 1" :aria-disabled="off(page - 1) ? 'true' : undefined" @click="go(page - 1)"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart }">{{ t.previous }}</IconText></button>
      </li>
      <li v-for="item in items" :key="item.key">
        <span v-if="item.gap" class="jn-pagination__gap"><span aria-hidden="true">…</span><span class="jn-sr">{{ t.gap }}</span></span>
        <AppLink v-else-if="href" class="jn-pagination__link" :href="pageHref(item.n)" :aria-label="fill(t.page, { page: item.n })"
          :aria-current="item.n === page ? 'page' : undefined">{{ item.n }}</AppLink>
        <button v-else class="jn-pagination__link" type="button" :data-page="item.n" :aria-label="fill(t.page, { page: item.n })"
          :aria-current="item.n === page ? 'page' : undefined" @click="emit('change', item.n)">{{ item.n }}</button>
      </li>
      <li>
        <span v-if="href && off(page + 1)" class="jn-pagination__link" role="link" aria-disabled="true"><IconText :icons="{ iconEnd: $slots.iconEnd ?? iconEnd }">{{ t.next }}</IconText></span>
        <AppLink v-else-if="href" class="jn-pagination__link" rel="next" :href="pageHref(page + 1)"><IconText :icons="{ iconEnd: $slots.iconEnd ?? iconEnd }">{{ t.next }}</IconText></AppLink>
        <button v-else class="jn-pagination__link" type="button" :data-page="off(page + 1) ? undefined : page + 1" :aria-disabled="off(page + 1) ? 'true' : undefined" @click="go(page + 1)"><IconText :icons="{ iconEnd: $slots.iconEnd ?? iconEnd }">{{ t.next }}</IconText></button>
      </li>
    </ul>
  </nav>
</template>
