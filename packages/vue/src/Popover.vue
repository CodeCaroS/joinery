<script setup>
// Popover: a button and a non-modal layer on the native Popover API. The button opens and closes it;
// Escape and a click beside it close it, and focus goes back to the button. open lets the app open it too;
// emits "close" whenever it closes. For menus and small forms, never for a decision the user must make.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { syncPopover, onPopoverClose } from "@codecaros/joinery-core/behaviors/popover.js";
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true }, open: Boolean,
  variant: { type: String, default: "secondary" } });
const emit = defineEmits(["close"]);
const panel = ref(null);
const trigger = ref(null);
let stop;
onMounted(() => { stop = onPopoverClose(panel.value, () => emit("close")); syncPopover(panel.value, trigger.value, props.open); });
onBeforeUnmount(() => stop?.());
watch(() => props.open, open => syncPopover(panel.value, trigger.value, open));
</script>

<template>
  <div class="jn-popover" :data-open="open ? '' : undefined">
    <button ref="trigger" type="button" :class="['jn-button', `jn-button--${variant}`, 'jn-popover__trigger']" :popovertarget="id">
      <span class="jn-button__label">{{ label }}</span>
    </button>
    <div ref="panel" :id="id" class="jn-popover__panel" popover="auto"><slot /></div>
  </div>
</template>
