<script setup>
// Command menu: a modal search over commands ({ id, label, keywords?, shortcut? }). Type to filter,
// ArrowUp/ArrowDown to move, Enter or a click to run, Escape to close. Emits "run" with the command id;
// set open to false on run and close. Opening it with a shortcut (Mod+K) is the app's job:
// use matchesShortcut() from @codecaros/joinery-core/behaviors/shortcut.js.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
import { filterCommands, moveActive } from "@codecaros/joinery-core/behaviors/commands.js";
import { isComposing } from "@codecaros/joinery-core/behaviors/keys.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { IconText } from "./icon-text.js";
const props = defineProps({
  id: { type: String, required: true }, open: Boolean,
  commands: { type: Array, default: () => [] }, recent: { type: Array, default: () => [] },
  label: { type: String, default: "Commands" }, placeholder: { type: String, default: "Type a command" },
  emptyText: { type: String, default: "No command found" }, runLabel: { type: String, default: "Run" },
  apple: { type: Boolean, default: undefined },
});
const emit = defineEmits(["run", "close"]);
const el = ref(null);
const query = ref("");
const active = ref(0);
const mac = computed(() => props.apple ?? isApple());
const shown = computed(() => filterCommands(props.commands, query.value, props.recent));
const current = computed(() => shown.value[Math.min(active.value, shown.value.length - 1)]);
function sync() {
  const dialog = el.value;
  if (!dialog) return;
  if (props.open && !dialog.open) { query.value = ""; active.value = 0; openDialog(dialog); }
  if (!props.open && dialog.open) dialog.close();
}
onMounted(sync);
watch(() => props.open, sync);
onBeforeUnmount(() => leaveDialog(el.value)); // taken out of the page while open: the focus goes back
watch([active, query], () => nextTick(() => el.value?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" })));
function run(command) { if (command) emit("run", command.id); }
function input(event) { query.value = event.target.value; active.value = 0; }
function keydown(event) {
  if (isComposing(event)) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    active.value = moveActive(Math.min(active.value, shown.value.length - 1), event.key === "ArrowDown" ? 1 : -1, shown.value.length);
  } else if (event.key === "Enter") { event.preventDefault(); run(current.value); }
}
</script>

<template>
  <dialog ref="el" :id="id" class="jn-dialog jn-command" :aria-label="label" :data-open="open ? '' : undefined" @close="emit('close')">
    <input class="jn-command__input" type="text" role="combobox" :aria-label="label" aria-expanded="true"
      :aria-controls="`${id}-list`" aria-autocomplete="list" :aria-activedescendant="current ? `${id}-${current.id}` : undefined"
      :placeholder="placeholder" autocomplete="off" :value="query" @input="input" @keydown="keydown" />
    <ul class="jn-command__list" :id="`${id}-list`" role="listbox" :aria-label="label">
      <li v-for="command in shown" :key="command.id" class="jn-command__option" :id="`${id}-${command.id}`" role="option"
        :aria-selected="command === current ? 'true' : 'false'" :data-id="command.id" :data-keywords="command.keywords?.join(',')"
        :aria-keyshortcuts="command.shortcut ? ariaKeyShortcuts(command.shortcut, { apple: mac }) : undefined"
        @pointermove="active = shown.indexOf(command)" @click="run(command)">
        <span class="jn-command__label"><IconText :icons="command">{{ command.label }}</IconText></span>
        <kbd v-if="command.shortcut" class="jn-kbd" aria-hidden="true">{{ formatShortcut(command.shortcut, { apple: mac }) }}</kbd>
      </li>
    </ul>
    <p class="jn-command__empty" role="status" :data-empty-text="emptyText">{{ shown.length ? "" : emptyText }}</p>
    <p class="jn-command__footer" aria-hidden="true"><span>{{ runLabel }}</span><kbd class="jn-kbd">{{ mac ? "↩\uFE0E" : "Enter" }}</kbd></p>
  </dialog>
</template>
