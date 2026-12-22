<script setup>
// Navigation rail. items: [{ href, label, icon?, current? }]. Three to seven top-level destinations.
// Every item keeps a visible label; icon is optional content above it.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { DrawIcon, IconText } from "./icon-text.js";
defineProps({ label: { type: String, required: true }, items: { type: Array, required: true } });
</script>

<template>
  <nav class="jn-rail" :aria-label="label">
    <ul class="jn-rail__list">
      <li v-for="item in items" :key="item.href">
        <a class="jn-rail__item" :href="safeHref(item.href)" :aria-current="item.current ? 'page' : undefined">
          <span v-if="item.icon" class="jn-rail__icon" aria-hidden="true"><DrawIcon :icon="item.icon" /></span>
          <span class="jn-rail__label"><IconText :icons="item">{{ item.label }}</IconText></span>
        </a>
      </li>
    </ul>
  </nav>
</template>
