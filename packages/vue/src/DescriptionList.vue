<script setup>
// Description list: facts as name and value in a real <dl>. items: [{ label, value, href?, action? }]; href and
// action together add a link at the end of the row, such as "Change", which screen readers hear with the label.
// layout "rows" puts the value beside its label, "line" puts short facts side by side, each under its label.
// The scoped slot "display" ({ item }) draws a value that is more than text.
import { AppLink } from "./app-link.js";
defineProps({ items: { type: Array, required: true }, layout: { type: String, default: "rows" } });
</script>

<template>
  <dl :class="['jn-facts', layout !== 'rows' && `jn-facts--${layout}`]">
    <div v-for="item in items" :key="item.label" class="jn-facts__item">
      <dt class="jn-facts__label">{{ item.label }}</dt>
      <dd class="jn-facts__value"><slot name="display" :item="item">{{ item.value }}</slot></dd>
      <dd v-if="item.href && item.action" class="jn-facts__action"><AppLink :href="item.href">{{ item.action }}<span class="jn-sr">{{ ` ${item.label}` }}</span></AppLink></dd>
    </div>
  </dl>
</template>
