<script>
  // ChatComposer: the field to write a message and its send button. id is the field's id; label names it
  // for screen readers. With a keyboard Enter sends and Shift+Enter adds a line (on touch screens Enter adds a line); onsend(text) gets the trimmed text, then the
  // field empties and keeps the focus. Empty messages are not sent. sendLabel names the button.
  import { messageToSend, sendsOnKey } from "@codecaros/joinery-core/behaviors/composer.js";
  let { id, label, sendLabel = "Send", name = "message", onsend, class: className, ...rest } = $props();
  let field;
  const send = () => {
    const text = messageToSend(field.value);
    if (text === null) return;
    onsend?.(text);
    field.value = "";
    field.focus();
  };
</script>

<form method="post" {...rest} class={["jn-composer", className]} onsubmit={event => { event.preventDefault(); send(); }}>
  <label class="jn-sr" for={id}>{label}</label>
  <textarea bind:this={field} class="jn-composer__input" {id} {name} rows="1"
    onkeydown={event => { if (sendsOnKey(event)) { event.preventDefault(); send(); } }}></textarea>
  <button type="submit" class="jn-button jn-button--primary jn-composer__send"><span class="jn-button__label">{sendLabel}</span></button>
</form>
