<script setup>
// App bar: the page header with a skip link, the name linking home (#logo slot, decorative), the main
// navigation (items: [{ href, label, current? }]) and tools at the end (default slot, e.g. a ThemeSwitch).
// withBottomBar leaves the navigation out under 600px, for an app that shows it in a BottomBar there.
// skipTo: id of the main content, null for no skip link. Put it first in <body>.
import { AppLink } from "./app-link.js";
import SkipLink from "./SkipLink.vue";
import { IconText } from "./icon-text.js";
defineProps({ title: { type: String, required: true }, home: { type: String, default: "/" }, items: { type: Array, default: () => [] },
  navLabel: { type: String, default: "Main" }, skipTo: { type: String, default: "main" }, skipLabel: { type: String, default: "Skip to content" }, withBottomBar: Boolean });
</script>

<template>
  <header :class="['jn-appbar', withBottomBar && 'jn-appbar--with-bar']">
    <SkipLink v-if="skipTo" :target="skipTo" :label="skipLabel" />
    <AppLink class="jn-appbar__home" :href="home">
      <span v-if="$slots.logo" class="jn-appbar__logo" aria-hidden="true"><slot name="logo" /></span>
      <span class="jn-appbar__title">{{ title }}</span>
    </AppLink>
    <nav v-if="items.length" class="jn-appbar__nav" :aria-label="navLabel">
      <ul class="jn-appbar__list">
        <li v-for="item in items" :key="item.href"><AppLink class="jn-appbar__item" :href="item.href" :aria-current="item.current ? 'page' : undefined"><IconText :icons="item">{{ item.label }}</IconText></AppLink></li>
      </ul>
    </nav>
    <div v-if="$slots.default" class="jn-appbar__end"><slot /></div>
  </header>
</template>
