<script setup>
// ImageViewer: a small button that opens a picture large in a Dialog. title names the dialog and follows the
// label for screen readers ("Enlarge picture: Pricing calculator"), as several can stand on one page. alt says
// what the picture shows. On narrow screens the picture keeps a readable width and scrolls inside its own
// region, named by panLabel. The "actions" slot is the footer, for example a link to buy.
import { ref } from "vue";
import Button from "./Button.vue";
import Dialog from "./Dialog.vue";
defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, src: { type: String, required: true }, alt: { type: String, required: true },
  label: { type: String, default: "Enlarge picture" }, panLabel: { type: String, default: "Picture" }, closeLabel: { type: String, default: "Close" } });
const open = ref(false);
</script>

<template>
  <div class="jn-image-viewer">
    <Button variant="secondary" size="small" :aria-label="`${label}: ${title}`" aria-haspopup="dialog" @click="open = true">{{ label }}</Button>
    <Dialog :id="id" :title="title" :open="open" :close-label="closeLabel" class="jn-image-viewer__dialog" @close="open = false">
      <div class="jn-image-viewer__pan" role="region" :aria-label="panLabel" tabindex="0"><img class="jn-image-viewer__image" :src="src" :alt="alt" loading="lazy" decoding="async" /></div>
      <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    </Dialog>
  </div>
</template>
