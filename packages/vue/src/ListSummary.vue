<script setup>
// List summary: counts for a whole list. items: [{ count, label }]; note: e.g. "about 4 min left".
defineProps({ items: { type: Array, default: () => [] }, note: String });
</script>

<template>
  <p class="jn-summary"><span v-for="item in items" :key="item.label" class="jn-summary__item"><span class="jn-summary__count">{{ item.count }}</span> {{ item.label }}</span><span v-if="note" class="jn-summary__note">{{ note }}</span></p>
</template>
