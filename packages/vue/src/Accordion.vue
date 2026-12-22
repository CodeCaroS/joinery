<script setup>
// Accordion: a stack of native disclosures; several can be open at once, so people can compare.
// A name (unique on the page) makes it exclusive: opening one closes the others (the HTML name attribute on details). items: [{ summary, content, open? }];
// the scoped slot "panel" ({ item }) renders richer content.
// The browser holds the open state; @toggle({ index, open }) reports it.
import { IconText } from "./icon-text.js";
defineProps({ name: String, items: { type: Array, required: true } });
const emit = defineEmits(["toggle"]);
</script>

<template>
  <div class="jn-accordion">
    <details v-for="(item, i) in items" :key="i" class="jn-disclosure" :name="name" :open="item.open || undefined"
      @toggle="emit('toggle', { index: i, open: $event.target.open })">
      <summary class="jn-disclosure__summary"><IconText :icons="item">{{ item.summary }}</IconText></summary>
      <div class="jn-disclosure__body"><slot name="panel" :item="item">{{ item.content }}</slot></div>
    </details>
  </div>
</template>
