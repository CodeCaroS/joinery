<script setup>
// App bar: the page header with a skip link, the name linking home (#logo slot, decorative), the main
// navigation (items: [{ href, label, current? }]) and tools at the end (default slot, e.g. a ThemeSwitch).
// skipTo: id of the main content, null for no skip link. Put it first in <body>.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import SkipLink from "./SkipLink.vue";
import { IconText } from "./icon-text.js";
defineProps({ title: { type: String, required: true }, home: { type: String, default: "/" }, items: { type: Array, default: () => [] },
  navLabel: { type: String, default: "Main" }, skipTo: { type: String, default: "main" }, skipLabel: { type: String, default: "Skip to content" } });
</script>

<template>
  <header class="jn-appbar">
    <SkipLink v-if="skipTo" :target="skipTo" :label="skipLabel" />
    <a class="jn-appbar__home" :href="safeHref(home)">
      <span v-if="$slots.logo" class="jn-appbar__logo" aria-hidden="true"><slot name="logo" /></span>
      <span class="jn-appbar__title">{{ title }}</span>
    </a>
    <nav v-if="items.length" class="jn-appbar__nav" :aria-label="navLabel">
      <ul class="jn-appbar__list">
        <li v-for="item in items" :key="item.href"><a class="jn-appbar__item" :href="safeHref(item.href)" :aria-current="item.current ? 'page' : undefined"><IconText :icons="item">{{ item.label }}</IconText></a></li>
      </ul>
    </nav>
    <div v-if="$slots.default" class="jn-appbar__end"><slot /></div>
  </header>
</template>
