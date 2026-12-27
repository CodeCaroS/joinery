<script setup>
// Action bar: the buttons of a long form or page, kept at the bottom of the window (or of the Dialog it is in)
// while the content above scrolls. The main action comes first. Put it last inside the form, so its submit
// button sends the form. It reports its height, so a focused field scrolls to above it.
import { onBeforeUnmount, onMounted, ref } from "vue";
import { watchActionBar } from "@codecaros/joinery-core/behaviors/action-bar.js";
const el = ref(null);
let stop;
onMounted(() => { stop = watchActionBar(el.value); });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <div ref="el" class="jn-actionbar"><slot /></div>
</template>
