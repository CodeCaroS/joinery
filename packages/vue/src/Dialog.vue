<script setup>
// Modal dialog on native <dialog>. open drives showModal()/close(); emits "close" on Escape and close().
// id is required: it ties the title to the dialog. The "actions" slot is the footer, primary action last.
// The close button (✕, named by closeLabel) is there, as touch screens have no Escape key; :close-label="null"
// leaves it out, only for dialogs whose own actions include a way out (ConfirmDialog's Cancel). size "wide" is for an editor or two columns.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
const props = defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, open: Boolean, closeLabel: { type: String, default: "Close" },
  size: { type: String, default: "default" } });
const emit = defineEmits(["close"]);
const el = ref(null);
function sync() {
  const dialog = el.value;
  if (!dialog) return;
  if (props.open && !dialog.open) openDialog(dialog);
  if (!props.open && dialog.open) dialog.close();
}
onMounted(sync);
watch(() => props.open, sync);
onBeforeUnmount(() => leaveDialog(el.value)); // taken out of the page while open: the focus goes back
</script>

<template>
  <dialog ref="el" :id="id" :class="['jn-dialog', size !== 'default' && `jn-dialog--${size}`]" :aria-labelledby="`${id}-title`" :data-open="open ? '' : undefined" @close="emit('close')">
    <h2 v-if="!closeLabel" class="jn-dialog__title" :id="`${id}-title`">{{ title }}</h2>
    <div v-else class="jn-dialog__bar">
      <h2 class="jn-dialog__title" :id="`${id}-title`">{{ title }}</h2>
      <button type="button" class="jn-dialog__close" :aria-label="closeLabel" @click="el?.close()"><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
    </div>
    <div class="jn-dialog__body"><slot /></div>
    <div v-if="$slots.actions" class="jn-dialog__actions"><slot name="actions" /></div>
  </dialog>
</template>
