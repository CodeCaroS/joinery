import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";

/**
 * ChatLog: the messages of a conversation, oldest first, in a log region that announces new messages
 * politely. label names it ("Chat with Ana"). messages: [{ id, author, text, time, datetime?, own?,
 * attachments?: [{ name, href, size? }] }]; time is the text shown ("14:02"), datetime the machine-readable
 * moment. Own messages sit at the end side on the soft surface; every message names its author, so own and
 * others differ by more than position and color. Pair it with ChatComposer.
 */
export function ChatLog({ label, messages, className, ...rest }) {
  return (
    <div {...rest} className={cx("jn-chat", className)} role="log" aria-label={label}>
      <ol className="jn-chat__list" role="list">
        {messages.map(m => (
          <li key={m.id} className={cx("jn-chat__message", m.own && "jn-chat__message--own")}>
            <p className="jn-chat__meta"><span className="jn-chat__author">{m.author}</span> <time className="jn-chat__time" dateTime={m.datetime}>{m.time}</time></p>
            <p className="jn-chat__bubble">{m.text}</p>
            {m.attachments?.length > 0 && (
              <ul className="jn-chat__attachments" role="list">
                {m.attachments.map((a, i) => <li key={i}><a className="jn-chat__attachment" href={safeHref(a.href)}>{a.name}{a.size && <span className="jn-chat__size">{a.size}</span>}</a></li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
