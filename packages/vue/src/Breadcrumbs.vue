<script setup>
// Breadcrumbs: the current page and its ancestors in the hierarchy, starting at home. items: [{ href, label }],
// the last one is the current page: shown as text with aria-current, never as a link.
import { AppLink } from "./app-link.js";
import { IconText } from "./icon-text.js";
defineProps({ label: { type: String, default: "Breadcrumb" }, items: { type: Array, required: true } });
</script>

<template>
  <nav class="jn-crumbs" :aria-label="label">
    <ol class="jn-crumbs__list">
      <li v-for="(item, i) in items" :key="item.href ?? item.label" class="jn-crumbs__item">
        <span v-if="i === items.length - 1" class="jn-crumbs__current" aria-current="page"><IconText :icons="item">{{ item.label }}</IconText></span>
        <AppLink v-else class="jn-crumbs__link" :href="item.href"><IconText :icons="item">{{ item.label }}</IconText></AppLink>
      </li>
    </ol>
  </nav>
</template>
