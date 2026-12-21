import { moreText as fillMore } from "@codecaros/joinery-core/behaviors/avatar.js";
import { Avatar } from "./Avatar.jsx";
import { cx } from "./cx.js";

/**
 * Avatar group: the first max people of a list as avatars, then "+n" for the rest, which is read as
 * moreText ("{n} more"). label names the group, e.g. "Editors". people: [{ name, src }].
 */
export function AvatarGroup({ label, people, max = 3, size = "m", moreText = "{n} more", className, ...rest }) {
  // Nobody to show: no empty named group for screen readers.
  if (!people?.length) return null;
  const shown = people.slice(0, max);
  const hidden = people.length - shown.length;
  return (
    <div {...rest} className={cx("jn-avatars", className)} role="group" aria-label={label}>
      {shown.map((p, i) => <Avatar key={i} name={p.name} src={p.src} size={size} />)}
      {hidden > 0 && (
        <span className={cx("jn-avatar", "jn-avatars__more", size !== "m" && `jn-avatar--${size}`)} role="img" aria-label={fillMore(moreText, hidden)}>
          <span aria-hidden="true">+{hidden}</span>
        </span>
      )}
    </div>
  );
}
