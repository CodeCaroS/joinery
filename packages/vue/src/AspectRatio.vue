<script setup>
// AspectRatio: a box that keeps its ratio as its width changes, so the page does not jump while a picture
// loads. ratio: "1/1", "4/3", "3/2", "16/9" (default), "3/4" or "9/16". The image or video in the slot fills
// the box and is cropped, never stretched; give it its own alt text.
import { ratioClass } from "@codecaros/joinery-core/behaviors/ratio.js";
defineProps({ ratio: { type: String, default: "16/9" } });
</script>

<template>
  <div :class="['jn-ratio', `jn-ratio--${ratioClass(ratio)}`]"><slot /></div>
</template>
