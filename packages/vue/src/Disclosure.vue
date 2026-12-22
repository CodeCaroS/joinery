<script setup>
// Disclosure on native details/summary. Give several the same name to let only one stay open.
import { ICON, IconText } from "./icon-text.js";
defineProps({ summary: { type: String, required: true }, open: Boolean, name: String, iconStart: ICON, iconEnd: ICON });
const emit = defineEmits(["toggle"]);
</script>

<template>
  <details class="jn-disclosure" :open="open || undefined" :name="name" @toggle="emit('toggle', $event.target.open)">
    <summary class="jn-disclosure__summary"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }">{{ summary }}</IconText></summary>
    <div class="jn-disclosure__body"><slot /></div>
  </details>
</template>
