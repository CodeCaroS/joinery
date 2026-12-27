<script setup>
// Bottom sheet: a modal native <dialog> at the bottom edge for short, temporary tasks. open drives
// showModal()/close(); emits "close" on the close button, Escape and a swipe down. One sheet at a time.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { createSheetDrag } from "@codecaros/joinery-core/behaviors/sheet.js";
const props = defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, open: Boolean,
  closeLabel: { type: String, default: "Close" } });
const emit = defineEmits(["close"]);
const el = ref(null);
const bar = ref(null);
let drag;
function sync() {
  const dialog = el.value;
  if (!dialog) return;
  if (props.open && !dialog.open) openDialog(dialog);
  if (!props.open && dialog.open) dialog.close();
}
onMounted(() => { sync(); drag = createSheetDrag(el.value, bar.value, { onDismiss: () => el.value?.close() }); });
onBeforeUnmount(() => drag?.destroy());
watch(() => props.open, sync);
onBeforeUnmount(() => leaveDialog(el.value)); // taken out of the page while open: the focus goes back
</script>

<template>
  <dialog ref="el" :id="id" class="jn-dialog jn-sheet" :aria-labelledby="`${id}-title`" :data-open="open ? '' : undefined" @close="emit('close')">
    <div ref="bar" class="jn-sheet__bar">
      <span class="jn-sheet__grabber" aria-hidden="true"></span>
      <h2 class="jn-dialog__title" :id="`${id}-title`">{{ title }}</h2>
      <button type="button" class="jn-sheet__close" :aria-label="closeLabel" @click="el?.close()"><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
    </div>
    <div class="jn-dialog__body"><slot /></div>
  </dialog>
</template>
