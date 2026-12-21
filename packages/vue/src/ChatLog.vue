<script setup>
// ChatLog: the messages of a conversation, oldest first, in a log region that announces new messages
// politely. label names it. messages: [{ id, author, text, time, datetime?, own?, attachments?: [{ name,
// href, size? }] }]. Own messages sit at the end side on the soft surface; every message names its author.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
defineProps({ label: { type: String, required: true }, messages: { type: Array, required: true } });
</script>

<template>
  <div class="jn-chat" role="log" :aria-label="label">
    <ol class="jn-chat__list" role="list">
      <li v-for="m in messages" :key="m.id" :class="['jn-chat__message', m.own && 'jn-chat__message--own']">
        <p class="jn-chat__meta"><span class="jn-chat__author">{{ m.author }}</span> <time class="jn-chat__time" :datetime="m.datetime">{{ m.time }}</time></p>
        <p class="jn-chat__bubble">{{ m.text }}</p>
        <ul v-if="m.attachments?.length" class="jn-chat__attachments" role="list">
          <li v-for="(a, i) in m.attachments" :key="i"><a class="jn-chat__attachment" :href="safeHref(a.href)">{{ a.name }}<span v-if="a.size" class="jn-chat__size">{{ a.size }}</span></a></li>
        </ul>
      </li>
    </ol>
  </div>
</template>
