<script setup>
// TreeView (APG tree pattern): nested items that open and close, one of them selected, such as folders.
// id prefixes the item ids; label names the tree. items: [{ value, label, children?, expanded? }]; values
// become part of ids, so keep them id-safe. v-model holds the selected item; @toggle({ value, open }) reports
// opening and closing. One Tab stop; the arrow keys move, open and close; a click selects and toggles.
import { computed, getCurrentInstance, h, ref } from "vue";
import { treeAction, treeTabStop, initialExpanded } from "@codecaros/joinery-core/behaviors/tree.js";
import { IconText } from "./icon-text.js";
const props = defineProps({
  id: { type: String, required: true }, label: { type: String, required: true }, items: { type: Array, required: true },
  modelValue: { type: String, default: undefined }, density: { type: String, default: "default" },
});
const emit = defineEmits(["update:modelValue", "toggle"]);
const expanded = ref(initialExpanded(props.items));
const own = ref(props.modelValue);
const focused = ref();
// Controlled like in React and Svelte: only when the app listens (v-model); a modelValue alone is where it starts.
const listens = !!getCurrentInstance()?.vnode.props?.["onUpdate:modelValue"];
const selected = computed(() => (listens && props.modelValue !== undefined ? props.modelValue : own.value));
const stop = computed(() => treeTabStop(props.items, expanded.value, focused.value, selected.value));
const toggle = (v, open) => {
  const next = new Set(expanded.value);
  if (open) next.add(v); else next.delete(v);
  expanded.value = next;
  emit("toggle", { value: v, open });
};
const select = v => { const was = selected.value; own.value = v; if (v !== was) emit("update:modelValue", v); };
const onKeydown = event => {
  const a = treeAction(event, event.currentTarget);
  if (!a) return;
  if (a.focus) { focused.value = a.focus.dataset.value; a.focus.focus(); }
  if (a.open) toggle(a.open.dataset.value, true);
  if (a.close) toggle(a.close.dataset.value, false);
  if (a.select) select(a.select.dataset.value);
};
// One item and, inside it, its children: a render function, because the tree nests to any depth.
const Node = ({ item }) => {
  const parent = !!item.children?.length, open = expanded.value.has(item.value);
  const mine = event => event.target.closest('[role="treeitem"]') === event.currentTarget;
  // A click counts on the item's own row, not on the indent of its children.
  const row = event => event.target.closest(".jn-tree__label")?.parentElement === event.currentTarget;
  return h("li", {
    class: "jn-tree__item", role: "treeitem", id: `${props.id}-${item.value}`, "data-value": item.value,
    "aria-labelledby": `${props.id}-${item.value}-label`, "aria-expanded": parent ? String(open) : undefined,
    "aria-selected": item.value === selected.value ? "true" : "false", tabindex: item.value === stop.value ? 0 : -1,
    onFocus: event => { if (mine(event)) focused.value = item.value; },
    onClick: event => { if (!row(event)) return; select(item.value); if (parent) toggle(item.value, !open); },
  }, [
    h("span", { class: "jn-tree__label", id: `${props.id}-${item.value}-label` }, [h(IconText, { icons: item }, () => item.label)]),
    parent ? h("ul", { class: "jn-tree__group", role: "group", hidden: !open }, item.children.map(child => h(Node, { item: child, key: child.value }))) : null,
  ]);
};
Node.props = ["item"];
</script>

<template>
  <ul :class="['jn-tree', density !== 'default' && `jn-tree--${density}`]" role="tree" :aria-label="label" @keydown="onKeydown">
    <Node v-for="item in items" :key="item.value" :item="item" />
  </ul>
</template>
