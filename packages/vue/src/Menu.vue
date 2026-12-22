<script setup>
// Menu: a button that opens a list of actions (APG menu button), or with context a context menu that opens
// at the pointer on a right click or a long press in its slot. items: { value, label, shortcut?, danger?,
// disabled? }, { separator: true } or { group: "Label", items: [...] }. Arrow keys, Home/End and a first
// letter move; Enter, Space or a click picks: emits "select" with the value, closes, gives focus back.
// To pick a value that stays shown, use Select; to search and run commands, CommandMenu.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { createMenu } from "@codecaros/joinery-core/behaviors/menu.js";
import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
import { ICON, IconText } from "./icon-text.js";
const props = defineProps({ id: { type: String, required: true }, label: { type: String, required: true },
  items: { type: Array, default: () => [] }, variant: { type: String, default: "secondary" }, context: Boolean, iconStart: ICON, iconEnd: ICON,
  apple: { type: Boolean, default: undefined } });
const emit = defineEmits(["select"]);
const el = ref(null);
const mac = computed(() => props.apple ?? isApple());
const itemAttrs = item => ({
  class: ["jn-menu__item", item.danger && "jn-menu__item--danger"], role: "menuitem", tabindex: "-1", "data-value": item.value,
  "aria-disabled": item.disabled ? "true" : undefined,
  "aria-keyshortcuts": item.shortcut ? ariaKeyShortcuts(item.shortcut, { apple: mac.value }) : undefined,
});
let menu;
onMounted(() => { menu = createMenu(el.value, { onSelect: value => emit("select", value) }); });
onBeforeUnmount(() => menu?.destroy());
</script>

<template>
  <div ref="el" :class="['jn-menu', context && 'jn-menu--context']">
    <div v-if="context" class="jn-menu__area" tabindex="0" role="group" :aria-label="label" aria-keyshortcuts="Shift+F10"><slot /></div>
    <button v-else type="button" :class="['jn-button', `jn-button--${variant}`, 'jn-menu__button']" :popovertarget="id"
      aria-haspopup="menu" aria-expanded="false" :aria-controls="id"><span class="jn-button__label"><IconText :icons="{ iconStart: $slots.iconStart ?? iconStart, iconEnd: $slots.iconEnd ?? iconEnd }">{{ label }}</IconText></span></button>
    <div :id="id" class="jn-menu__list" role="menu" :aria-label="label" popover="auto">
      <template v-for="(item, i) in items" :key="i">
        <div v-if="item.separator" class="jn-menu__separator" role="separator"></div>
        <div v-else-if="item.group" class="jn-menu__group" role="group" :aria-labelledby="`${id}-g${i}`">
          <div class="jn-menu__heading" :id="`${id}-g${i}`" role="presentation">{{ item.group }}</div>
          <template v-for="(child, j) in item.items" :key="j">
            <div v-if="child.separator" class="jn-menu__separator" role="separator"></div>
            <button v-else type="button" v-bind="itemAttrs(child)"><span class="jn-menu__label"><IconText :icons="child">{{ child.label }}</IconText></span><kbd v-if="child.shortcut" class="jn-kbd" aria-hidden="true">{{ formatShortcut(child.shortcut, { apple: mac }) }}</kbd></button>
          </template>
        </div>
        <button v-else type="button" v-bind="itemAttrs(item)"><span class="jn-menu__label"><IconText :icons="item">{{ item.label }}</IconText></span><kbd v-if="item.shortcut" class="jn-kbd" aria-hidden="true">{{ formatShortcut(item.shortcut, { apple: mac }) }}</kbd></button>
      </template>
    </div>
  </div>
</template>
