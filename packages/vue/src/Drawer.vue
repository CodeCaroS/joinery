<script setup>
// Drawer: a modal side panel on native <dialog>. With items it is the app's navigation and slides in from the
// inline start edge; without them it shows the default slot, such as the details of a table row, with side="end".
// items: [{ href, label, current? }]. open drives showModal()/close(); emits "close" on the close button,
// Escape and a click beside it. With items, the default slot goes below the list (account, settings).
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { AppLink } from "./app-link.js";
import { IconText } from "./icon-text.js";
const props = defineProps({ id: { type: String, required: true }, title: { type: String, required: true },
  items: { type: Array, default: undefined }, side: { type: String, default: "start" }, open: Boolean, closeLabel: { type: String, default: "Close" } });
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
  <dialog ref="el" :id="id" :class="['jn-dialog', 'jn-drawer', side === 'end' && 'jn-drawer--end']" :aria-labelledby="`${id}-title`" :data-open="open ? '' : undefined" closedby="any" @close="emit('close')">
    <div class="jn-drawer__bar">
      <h2 class="jn-dialog__title" :id="`${id}-title`">{{ title }}</h2>
      <button type="button" class="jn-drawer__close" :aria-label="closeLabel" @click="el?.close()"><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
    </div>
    <nav v-if="items?.length" class="jn-drawer__nav" :aria-labelledby="`${id}-title`">
      <ul class="jn-drawer__list">
        <li v-for="item in items" :key="item.href">
          <AppLink class="jn-drawer__item" :href="item.href" :aria-current="item.current ? 'page' : undefined"><IconText :icons="item">{{ item.label }}</IconText></AppLink>
        </li>
      </ul>
    </nav>
    <div v-if="$slots.default" :class="items?.length ? 'jn-drawer__footer' : 'jn-drawer__body'"><slot /></div>
  </dialog>
</template>
