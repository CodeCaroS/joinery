<script setup>
// Modal dialog on native <dialog>. open drives showModal()/close(); emits "close" on Escape and close().
// id is required: it ties the title to the dialog. The "actions" slot is the footer, primary action last.
import { onMounted, ref, watch } from "vue";
const props = defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, open: Boolean });
const emit = defineEmits(["close"]);
const el = ref(null);
function sync() {
  const dialog = el.value;
  if (!dialog) return;
  if (props.open && !dialog.open) dialog.showModal();
  if (!props.open && dialog.open) dialog.close();
}
onMounted(sync);
watch(() => props.open, sync);
</script>

<template>
  <dialog ref="el" :id="id" class="jn-dialog" :aria-labelledby="`${id}-title`" :data-open="open ? '' : undefined" @close="emit('close')">
    <h2 class="jn-dialog__title" :id="`${id}-title`">{{ title }}</h2>
    <div class="jn-dialog__body"><slot /></div>
    <div v-if="$slots.actions" class="jn-dialog__actions"><slot name="actions" /></div>
  </dialog>
</template>
