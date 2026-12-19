<script setup>
// Hold-to-confirm for destructive actions. Emits "confirm" once the button was held for `duration` ms.
import { onBeforeUnmount, ref } from "vue";
import { createHold, HOLD_KEYS } from "@joinery/core/behaviors/hold.js";

const props = defineProps({
  duration: { type: Number, default: 1200 },
  hint: { type: String, default: "Press and hold to confirm." },
});
const emit = defineEmits(["confirm"]);
const state = ref("idle");
const hold = createHold({ duration: props.duration, onChange: s => { state.value = s; }, onConfirm: () => emit("confirm") });
onBeforeUnmount(() => hold.destroy());

function down(event) { event.currentTarget.setPointerCapture?.(event.pointerId); hold.start(); }
function keydown(event) { if (HOLD_KEYS.includes(event.key) && !event.repeat) { event.preventDefault(); hold.start(); } }
function keyup(event) { if (HOLD_KEYS.includes(event.key)) hold.cancel(); }
</script>

<template>
  <button
    type="button"
    class="jn-button jn-button--danger jn-hold"
    :data-state="state"
    :style="{ '--jn-hold-duration': `${duration}ms` }"
    @pointerdown="down"
    @pointerup="hold.cancel()"
    @pointercancel="hold.cancel()"
    @pointerleave="hold.cancel()"
    @keydown="keydown"
    @keyup="keyup"
    @blur="hold.cancel()"
    @contextmenu.prevent
  ><span class="jn-hold__fill" aria-hidden="true"></span><span class="jn-button__label"><slot /></span><span class="jn-sr">{{ hint }}</span></button>
</template>
