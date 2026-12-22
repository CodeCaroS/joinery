<script setup>
// Bottom navigation bar for compact windows: three to five top-level destinations in the thumb zone.
// items: [{ href, label, icon?, current? }]. Every item keeps a visible label. The large-window
// counterpart is NavRail; show one or the other with .jn-compact-only and .jn-wide-only.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { DrawIcon, IconText } from "./icon-text.js";
defineProps({ label: { type: String, required: true }, items: { type: Array, required: true } });
</script>

<template>
  <nav class="jn-bar" :aria-label="label">
    <ul class="jn-bar__list">
      <li v-for="item in items" :key="item.href">
        <a class="jn-bar__item" :href="safeHref(item.href)" :aria-current="item.current ? 'page' : undefined">
          <span v-if="item.icon" class="jn-bar__icon" aria-hidden="true"><DrawIcon :icon="item.icon" /></span>
          <span class="jn-bar__label"><IconText :icons="item">{{ item.label }}</IconText></span>
        </a>
      </li>
    </ul>
  </nav>
</template>
