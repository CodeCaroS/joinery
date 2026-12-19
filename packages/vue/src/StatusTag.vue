<script setup>
// Status tag. state: "neutral" | "running" | "failed" | "ok". The text always names the state.
defineProps({ state: { type: String, default: "neutral" } });
</script>

<template><span :class="['jn-status', `jn-status--${state}`]"><slot /></span></template>
