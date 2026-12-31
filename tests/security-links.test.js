// Every component that links from props drops a javascript: URL, in all four integrations (#223). The list
// is the one the Security foundation names, so a new link component has to be added to both.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { loadRegistry } from "../scripts/registry-lib.mjs";
import { renderers as js } from "./render.js";
import { renderJinjaList } from "./render-jinja.js";

const BAD = "javascript:alert(1)";
const items = [{ href: BAD, label: "One" }, { href: `${BAD}//2`, label: "Two" }];
const CASES = {
  AppBar: { name: "joinery", home: BAD, label: "Main", items },
  BottomBar: { label: "Main", items },
  Breadcrumbs: { items: [...items, { href: "/here", label: "Here" }] },
  Card: { id: "c1", title: "Clip", href: BAD },
  ChatLog: { label: "Chat", messages: [{ id: "1", author: "Mira", time: "14:02", text: "Here", attachments: [{ name: "a.pdf", href: BAD }] }] },
  ConsentBanner: { title: "Storage", text: "We store one setting.", privacyHref: BAD, purposes: [{ id: "a", label: "Statistics" }] },
  DescriptionList: { items: [{ label: "Name", value: "Ada", href: BAD, action: "Change" }] },
  Drawer: { id: "d1", label: "Menu", items, open: true },
  ListGroup: { title: "Running", moreHref: BAD, moreLabel: "All" },
  ListRow: { title: "Clip", href: BAD, stateLabel: "Done" },
  NavRail: { label: "Main", items },
  Pagination: { page: 2, count: 3, href: `${BAD}//{page}` },
  Table: { id: "t1", caption: "Rows", rowHref: "href", columns: [{ key: "label", label: "Name" }], rows: items },
  Stepper: { current: 1, steps: [{ label: "Account", href: BAD }, { label: "Pay" }] },
};

const { elements } = loadRegistry();
const byName = new Map(elements.filter(e => e.kind === "component").map(e => [e.name, e]));
const names = Object.keys(CASES);
const jinja = renderJinjaList(names.map(name => ({ name, props: CASES[name] })));
const renderers = { ...js, jinja: async el => jinja[names.indexOf(el.name)] };

describe.each(names)("%s", name => {
  test.each(Object.keys(renderers))("drops a javascript: link (%s)", async fw => {
    const html = await renderers[fw](byName.get(name), { props: CASES[name] });
    // The component did render its links: each is an <a> that lost its href.
    if (name === "Table") { expect(html).toContain(">One<"); expect(html).not.toMatch(/<a[\s>]/); } // a row without a safe address is text
    else expect(html).toMatch(/<a[\s>]/);
    expect(html).not.toMatch(/javascript:/i);
  });
});

test("the Security foundation names every component that links through safeHref", () => {
  const dir = "packages/react/src/";
  const linking = readdirSync(dir).filter(f => f.endsWith(".jsx") && f !== "AppLink.jsx" && /\bsafeHref\(|<AppLink\b/.test(readFileSync(dir + f, "utf8"))).map(f => f.slice(0, -4)).sort();
  expect(linking).toEqual(names.slice().sort());
  const security = elements.find(e => e.id === "security");
  const constrained = security.relations.map(r => r.target);
  for (const name of linking) {
    expect(constrained).toContain(byName.get(name).id);
    expect(security.rules.find(r => r.text.includes("safeHref()")).text).toContain(name);
  }
});
