// The overview: one search field and one set of groups. Several groups can be chosen at once; none means all.
// The count is announced, and the choice is kept in the URL (?q=…&group=forms,patterns), so it can be linked.
// Only the page's own controls are enhanced: the pictures in the tiles stay pictures.
import { enhance } from "./joinery/behaviors/enhance.js";
import { placeTimeline } from "./joinery/behaviors/timeline.js";

const form = document.querySelector("[data-filter]");
enhance(document.querySelector(".site-bar"));
// The one picture whose layout needs script.
for (const timeline of document.querySelectorAll(".site-pic .jn-timeline")) placeTimeline(timeline);
const input = form.querySelector("input[type=search]");
const chips = [...form.querySelectorAll(".jn-chip")];
const count = form.querySelector("[data-count]");
const clear = form.querySelector("[data-clear]");
const results = document.querySelector("[data-results]");
const sections = [...results.querySelectorAll(".site-group")];
const items = new Map(sections.map(s => [s, [...s.querySelectorAll("[data-search]")]]));
const empty = results.querySelector("[data-empty]");
const params = new URLSearchParams(location.search);
input.value = params.get("q") ?? "";
const known = new Set(chips.map(c => c.dataset.value));
const wanted = (params.get("group") ?? "").split(",");
// Links from before the kinds became groups: ?kind=foundation.
const kind = { foundation: ["foundations"], pattern: ["patterns"], component: [...known].filter(g => !["foundations", "patterns", "choices"].includes(g)) }[params.get("kind")];
let groups = new Set([...wanted, ...(wanted[0] ? [] : kind ?? [])].filter(g => known.has(g)));
let said;

const run = () => {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  // A token is found by the start of its name (--jn-color); its bare words would match nearly everything.
  const found = item => words.every(w => item.dataset.search.includes(w) || (w.startsWith("--") && item.dataset.tokens.includes(w)));
  const named = item => words.length > 0 && !item.hidden && words.every(w => item.dataset.name.includes(w));
  let shown = 0;
  for (const section of sections) {
    let inSection = 0;
    for (const item of items.get(section)) {
      const hit = (!groups.size || groups.has(section.dataset.group)) && found(item);
      item.hidden = !hit;
      if (hit) inSection++;
    }
    section.hidden = inSection === 0;
    shown += inSection;
  }
  // What has the words in its name comes first, group by group; without a search the order is the page's own.
  const first = (list, test) => [...list.filter(test), ...list.filter(x => !test(x))];
  const order = first(sections, s => items.get(s).some(named));
  if (order.some((s, i) => s !== results.children[i])) results.prepend(...order);
  for (const [section, list] of items) {
    const ul = list[0].parentElement, sorted = first(list, named);
    if (sorted.some((li, i) => li !== ul.children[i])) ul.append(...sorted);
  }
  for (const c of chips) c.setAttribute("aria-pressed", String(groups.has(c.dataset.value)));
  empty.hidden = shown > 0;
  clear.hidden = !groups.size && !words.length;
  // The count is a status: it is said once typing pauses, not on every key.
  clearTimeout(said);
  said = setTimeout(() => { count.textContent = `${shown} ${shown === 1 ? "element" : "elements"}`; }, 500);
  const url = new URL(location.href);
  url.searchParams.delete("kind");
  for (const [k, v] of [["q", input.value], ["group", [...groups].join(",")]]) v ? url.searchParams.set(k, v) : url.searchParams.delete(k);
  history.replaceState(null, "", url);
};
// The filter stays in reach while the list scrolls: a new choice shows its first match, not the middle of the list.
const change = () => {
  run();
  if (results.getBoundingClientRect().top < 0) results.scrollIntoView();
};
form.addEventListener("submit", event => event.preventDefault());
input.addEventListener("input", change);
for (const chip of chips) chip.addEventListener("click", () => {
  const g = chip.dataset.value;
  if (!groups.delete(g)) groups.add(g);
  change();
});
clear.addEventListener("click", () => { input.value = ""; groups.clear(); change(); input.focus(); });
run();
// On a phone the groups are one row that scrolls sideways: a focused chip, and a chosen one from the URL, is
// shown whole.
const row = chips[0].closest("ul");
const reveal = chip => {
  const r = row.getBoundingClientRect(), c = chip.getBoundingClientRect(), room = 12;
  if (c.right > r.right - room) row.scrollLeft += c.right - r.right + room;
  else if (c.left < r.left + room) row.scrollLeft -= r.left - c.left + room;
};
row.addEventListener("focusin", event => reveal(event.target));
const chosen = chips.find(c => groups.has(c.dataset.value));
if (chosen) reveal(chosen);
