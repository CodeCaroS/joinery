<script setup>
// Load more: the count so far and a button for the next batch. Leave total out when the server doesn't know
// it (cursor pagination); set done once the last batch came. Emits "more" for the next batch;
// loading keeps the button's width and blocks double clicks.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { fill, keepFocusIn } from "@codecaros/joinery-core/behaviors/pages.js";
import Button from "./Button.vue";
import { ICON } from "./icon-text.js";
const TEXTS = { status: "Showing {shown} of {total}", statusOpen: "Showing {shown}", more: "Show {step} more", end: "All {total} shown" };
const props = defineProps({ shown: { type: Number, default: 0 }, total: Number, step: { type: Number, default: 20 },
  loading: Boolean, done: Boolean, texts: Object, iconStart: ICON, iconEnd: ICON });
const emit = defineEmits(["more"]);
const t = computed(() => ({ ...TEXTS, ...props.texts }));
const root = ref(null);
let stop = () => {};
onMounted(() => { stop = keepFocusIn(root.value, where => where.querySelector(".jn-more__status")); });
onBeforeUnmount(() => stop());
const known = computed(() => typeof props.total === "number");
const finished = computed(() => props.done || (known.value && props.shown >= props.total));
const status = computed(() => fill(finished.value && known.value ? t.value.end : known.value ? t.value.status : t.value.statusOpen,
  { shown: props.shown, total: props.total, step: props.step }));
</script>

<template>
  <div ref="root" class="jn-more">
    <p class="jn-more__status" role="status">{{ status }}</p>
    <Button v-if="!finished" variant="secondary" :loading="loading" :icon-start="$slots.iconStart ?? iconStart" :icon-end="$slots.iconEnd ?? iconEnd" @click="emit('more')">{{ fill(t.more, { step }) }}</Button>
  </div>
</template>
