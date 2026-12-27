// Room that bars take from the page (ActionBar, the sticky filter bar), as a custom property on a target. Two
// bars can be there at once, for example while one page gives way to the next: the taller one counts, and a
// bar that goes takes only its own height with it.
const rooms = new WeakMap(); // target -> { [name]: Map(owner -> px) }

/** Sets how much room owner needs, in px; 0 or less when it needs none (hidden, or gone). */
export function setRoom(target, name, owner, px) {
  if (!rooms.has(target)) rooms.set(target, {});
  const all = (rooms.get(target)[name] ??= new Map());
  if (px > 0) all.set(owner, Math.ceil(px)); else all.delete(owner);
  if (all.size) target.style.setProperty(name, `${Math.max(...all.values())}px`);
  else target.style.removeProperty(name);
}
