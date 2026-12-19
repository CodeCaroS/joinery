<script setup>
// Skeleton: grey placeholder blocks in the shape of content that is loading for the first time. Static, hidden
// from screen readers; the region that loads carries aria-busy. lines: text lines, media: a block above them.
defineProps({ lines: { type: Number, default: 3 }, media: { type: Boolean, default: false } });
</script>

<template>
  <div class="jn-skeleton" aria-hidden="true">
    <span v-if="media" class="jn-skeleton__media"></span>
    <span v-for="i in lines" :key="i" class="jn-skeleton__line"></span>
  </div>
</template>
