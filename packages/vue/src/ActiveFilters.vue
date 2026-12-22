<script setup>
// Active filters: what narrows the list right now, as input chips with a remove button each, plus
// "Clear filters". items: [{ id, label }]. Emits remove (id) and clear. Renders nothing without items;
// then focus goes to the element whose id is emptyFocus.
// texts: { active, remove ("Remove {label}"), clear }.
import { computed, nextTick, ref, watch } from "vue";
import { CHIP_TEXTS, fill, focusWhenEmpty, refocusAfterRemove } from "@codecaros/joinery-core/behaviors/chips.js";
const props = defineProps({ id: { type: String, required: true }, items: { type: Array, default: () => [] }, texts: Object, emptyFocus: String });
const emit = defineEmits(["remove", "clear"]);
const t = computed(() => ({ ...CHIP_TEXTS, ...props.texts }));
const root = ref(null);
function remove(itemId, index) { emit("remove", itemId); requestAnimationFrame(() => refocusAfterRemove(root.value, index)); }
watch(() => props.items.length, (n, before) => { if (before && !n) nextTick(() => focusWhenEmpty(props.emptyFocus)); });
</script>

<template>
  <div v-if="items.length" ref="root" class="jn-active-filters" role="group" :aria-labelledby="`${id}-label`" :data-empty-focus="emptyFocus">
    <span class="jn-chips__label" :id="`${id}-label`">{{ t.active }}</span>
    <ul class="jn-chips__list">
      <li v-for="(item, i) in items" :key="item.id">
        <span class="jn-chip jn-chip--input">
          <span class="jn-chip__label">{{ item.label }}</span>
          <button type="button" class="jn-chip__remove" :aria-label="fill(t.remove, { label: item.label })" :data-id="item.id"
            @click="remove(item.id, i)"><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
        </span>
      </li>
    </ul>
    <button type="button" class="jn-button jn-button--quiet jn-button--small jn-active-filters__clear" @click="emit('clear')"><span class="jn-button__label">{{ t.clear }}</span></button>
  </div>
</template>
