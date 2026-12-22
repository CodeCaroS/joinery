import { useRef } from "react";
import { messageToSend, sendsOnKey } from "@codecaros/joinery-core/behaviors/composer.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

/**
 * ChatComposer: the field to write a message and its send button. id is the field's id; label names it
 * ("Message to Ana", read by screen readers; the conversation shows what it is for). With a keyboard Enter sends and Shift+Enter adds a line (on touch
 * screens Enter adds a line and the button sends); onSend(text) gets the trimmed text, then the field empties and keeps the focus,
 * so the next message can follow at once. Empty messages are not sent. sendLabel names the button,
 * iconStart and iconEnd put an icon beside it.
 * hint and touchHint are the hidden words that say how it sends (the field's description); CSS keeps the one that
 * fits the pointer, since the keys work the other way on touch screens.
 */
export function ChatComposer({ id, label, sendLabel = "Send", iconStart, iconEnd, name = "message", hint = "Enter sends, Shift+Enter adds a line", touchHint = "Enter adds a line, the button sends", onSend, className, ...rest }) {
  const field = useRef(null);
  const send = () => {
    const text = messageToSend(field.current.value);
    if (text === null) return;
    onSend?.(text);
    field.current.value = "";
    field.current.focus();
  };
  return (
    <form method="post" {...rest} className={cx("jn-composer", className)} onSubmit={event => { event.preventDefault(); send(); }}>
      <label className="jn-sr" htmlFor={id}>{label}</label>
      <span className="jn-sr" id={`${id}-hint`}><span className="jn-composer__keys">{hint}</span><span className="jn-composer__touch">{touchHint}</span></span>
      <textarea ref={field} className="jn-composer__input" id={id} name={name} rows={1} aria-describedby={`${id}-hint`}
        onKeyDown={event => { if (sendsOnKey(event)) { event.preventDefault(); send(); } }}></textarea>
      <button type="submit" className="jn-button jn-button--primary jn-composer__send"><span className="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{sendLabel}</IconText></span></button>
    </form>
  );
}
