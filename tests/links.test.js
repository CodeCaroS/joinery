// setLink() (#246): the app's link component draws every link to a page of the app, in React and Vue.
import { afterEach, describe, expect, test } from "vitest";
import { createElement } from "react";
import { h } from "vue";
import * as React from "@codecaros/joinery-react";
import * as Vue from "@codecaros/joinery-vue";
import { isAppLink } from "@codecaros/joinery-core/behaviors/url.js";
import { renderers } from "./render.js";
import { normalize } from "./normalize.js";

const items = [{ href: "/a", label: "One", current: true }, { href: "https://example.com/", label: "Two" }];
const CASES = {
  AppBar: [{ title: "Clips", home: "/", items }, 2],
  BottomBar: [{ label: "Main", items }, 1],
  Breadcrumbs: [{ items: [...items, { label: "Here" }] }, 1],
  Card: [{ id: "c", title: "Clip", href: "/a" }, 1],
  ConsentBanner: [{ id: "k", title: "Storage", text: "One setting.", privacyHref: "/privacy" }, 1],
  Drawer: [{ id: "d", title: "Menu", items }, 1],
  ListGroup: [{ title: "Running", moreHref: "?all" }, 1],
  ListRow: [{ title: "Clip", href: "clip/1", stateLabel: "Done" }, 1],
  NavRail: [{ label: "Main", items }, 1],
  Pagination: [{ page: 2, count: 3, href: "?page={page}" }, 5],
  Table: [{ id: "t", caption: "Rows", rowHref: "href", columns: [{ key: "label", label: "Name" }], rows: items }, 1],
  Stepper: [{ current: 1, steps: [{ label: "Account", href: "/account" }, { label: "Pay" }] }, 1],
};
const setups = {
  react: () => React.setLink(({ href, ...rest }) => createElement("a", { ...rest, href, "data-router": "" })),
  vue: () => Vue.setLink(({ href, ...rest }, { slots }) => h("a", { ...rest, href, "data-router": "" }, slots.default?.())),
};
afterEach(() => { React.setLink(null); Vue.setLink(null); });

describe.each(Object.keys(CASES))("%s", name => {
  test.each(Object.keys(setups))("hands its links to the router and nothing else changes (%s)", async fw => {
    const [props, routed] = CASES[name];
    const plain = normalize(await renderers[fw]({ name }, { props }));
    setups[fw]();
    const html = normalize(await renderers[fw]({ name }, { props }));
    expect(html.match(/ data-router(="")?/g)).toHaveLength(routed);
    expect(html).not.toMatch(/<a [^>]*(data-router[^>]*example\.com|example\.com[^>]*data-router)/);
    expect(html.replace(/ data-router(="")?/g, "")).toBe(plain);
  });
});

test("only links to pages of the app count", () => {
  for (const href of ["/", "/a", "a/b", "../a", "?page=2", "/a:b", "/a#b"]) expect(isAppLink(href), href).toBe(true);
  for (const href of ["https://example.com", "mailto:a@example.com", "//example.com", "/\\example.com", "\t//example.com", "#main", undefined]) expect(isAppLink(href), String(href)).toBe(false);
});
