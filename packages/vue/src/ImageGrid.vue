<script setup>
// ImageGrid: pictures in even rows, all cropped to one ratio (default "4/3"), with an optional caption under
// each. items: [{ src, alt, caption? }]. alt says what the picture shows; leave it "" only when the caption
// already says everything. label names the list for screen readers. The columns follow the width.
import { ratioClass } from "@codecaros/joinery-core/behaviors/ratio.js";
defineProps({ items: { type: Array, required: true }, label: String, ratio: { type: String, default: "4/3" }, eager: { type: Number, default: 0 } });
</script>

<template>
  <ul v-if="items.length" class="jn-image-grid" role="list" :aria-label="label">
    <li v-for="(item, i) in items" :key="i">
      <figure class="jn-image-grid__item">
        <div :class="['jn-ratio', `jn-ratio--${ratioClass(ratio, '4/3')}`]"><img :src="item.src" :alt="item.alt ?? ''" :loading="i < eager ? undefined : 'lazy'" decoding="async" /></div>
        <figcaption v-if="item.caption" class="jn-image-grid__caption">{{ item.caption }}</figcaption>
      </figure>
    </li>
  </ul>
</template>
