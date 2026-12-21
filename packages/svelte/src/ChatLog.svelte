<script>
  // ChatLog: the messages of a conversation, oldest first, in a log region that announces new messages
  // politely. label names it. messages: [{ id, author, text, time, datetime?, own?, attachments?: [{ name,
  // href, size? }] }]. Own messages sit at the end side on the soft surface; every message names its author.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  let { label, messages, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-chat", className]} role="log" aria-label={label}>
  <ol class="jn-chat__list" role="list">
    {#each messages as m (m.id)}
      <li class={["jn-chat__message", m.own && "jn-chat__message--own"]}>
        <p class="jn-chat__meta"><span class="jn-chat__author">{m.author}</span> <time class="jn-chat__time" datetime={m.datetime}>{m.time}</time></p>
        <p class="jn-chat__bubble">{m.text}</p>
        {#if m.attachments?.length}
          <ul class="jn-chat__attachments" role="list">
            {#each m.attachments as a, i (i)}<li><a class="jn-chat__attachment" href={safeHref(a.href)}>{a.name}{#if a.size}<span class="jn-chat__size">{a.size}</span>{/if}</a></li>{/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ol>
</div>
