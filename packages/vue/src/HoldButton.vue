<script setup>
// Hold-to-confirm for destructive actions. Emits "confirm" once the button was held for `duration` ms.
import { onBeforeUnmount, ref, watchEffect } from "vue";
import { createHold, HOLD_KEYS, pointerOutside } from "@codecaros/joinery-core/behaviors/hold.js";
import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";

const props = defineProps({
  duration: { type: Number, default: 1200 },
  hint: { type: String, default: "Press and hold to confirm." },
});
const emit = defineEmits(["confirm"]);
const state = ref("idle");
const hold = createHold({ duration: props.duration, onChange: s => { state.value = s; }, onConfirm: () => emit("confirm") });
onBeforeUnmount(() => hold.destroy());
const el = ref(null);
watchEffect(() => setVar(el.value, "--jn-hold-duration", `${props.duration}ms`), { flush: "post" });

function move(event) { if (pointerOutside(event.currentTarget, event)) hold.cancel(); }
function keydown(event) { if (HOLD_KEYS.includes(event.key) && !event.repeat) { event.preventDefault(); hold.start(); } }
function keyup(event) { if (HOLD_KEYS.includes(event.key)) hold.cancel(); }
</script>

<template>
  <button
    ref="el"
    type="button"
    class="jn-button jn-button--danger jn-hold"
    :data-state="state"
    :data-duration="duration"
    @pointerdown="hold.start()"
    @pointermove="move"
    @pointerup="hold.cancel()"
    @pointercancel="hold.cancel()"
    @pointerleave="hold.cancel()"
    @keydown="keydown"
    @keyup="keyup"
    @blur="hold.cancel()"
    @contextmenu.prevent
  ><span class="jn-hold__fill" aria-hidden="true"></span><span class="jn-button__label"><slot /></span><span class="jn-sr">{{ hint }}</span></button>
</template>
