<script setup>
// Filter bar: the controls that narrow a list (search, Select, FilterChips, ActiveFilters) in the default
// slot, and one line with the result count, announced politely. sticky keeps it at the top; it then
// reports its height so focused elements scroll into view below it. label names the region.
import { onBeforeUnmount, onMounted, ref } from "vue";
import { watchStickyHeight } from "@codecaros/joinery-core/behaviors/chips.js";
const props = defineProps({ label: { type: String, default: "Filters" }, result: String, sticky: Boolean });
const el = ref(null);
let stop;
onMounted(() => { if (props.sticky) stop = watchStickyHeight(el.value); });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <section ref="el" :class="['jn-filterbar', sticky && 'jn-filterbar--sticky']" :aria-label="label">
    <div class="jn-filterbar__controls"><slot /></div>
    <p class="jn-filterbar__result" role="status">{{ result }}</p>
  </section>
</template>
