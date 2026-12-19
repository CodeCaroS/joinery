<script setup>
// Skip link: the first focusable element of the page; jumps to the element with id target (default "main").
defineProps({ target: { type: String, default: "main" }, label: { type: String, default: "Skip to content" } });
</script>

<template>
  <a class="jn-skip" :href="`#${target}`">{{ label }}</a>
</template>
