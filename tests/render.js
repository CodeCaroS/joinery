// Renders a component on the server in each framework, from the same example props.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { render as renderSvelte } from "svelte/server";
import { createRawSnippet } from "svelte";
import * as React from "@codecaros/joinery-react";
import * as Vue from "@codecaros/joinery-vue";
import * as Svelte from "@codecaros/joinery-svelte";

// An example's child is either text or one element, e.g. { "tag": "button", "text": "Copy" } for a Tooltip
// trigger, or { "tag": "img", "attrs": { "src": "...", "alt": "..." } } for the picture in an AspectRatio.
const attrs = child => ({ ...(child.tag === "button" ? { type: "button" } : {}), ...child.attrs });
const escape = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const VOID = new Set(["img", "input", "br", "hr"]);
export const childHtml = child => `<${child.tag}${Object.entries(attrs(child)).map(([k, v]) => ` ${k}="${escape(v)}"`).join("")}>${VOID.has(child.tag) ? "" : `${escape(child.text ?? "")}</${child.tag}>`}`;

// The renderers for one set of packages: the sources by default, or the built ones (tests/packages.test.js).
export const makeRenderers = ({ React, Vue, Svelte }) => ({
  react: async (el, ex) => renderToStaticMarkup(createElement(React[el.name], ex.props,
    ex.child ? createElement(ex.child.tag, attrs(ex.child), ex.child.text ?? undefined) : ex.text)),
  vue: async (el, ex) => {
    const props = { ...ex.props };
    if (el.model && el.model in props) { props.modelValue = props[el.model]; delete props[el.model]; }
    const slot = ex.child ? () => h(ex.child.tag, attrs(ex.child), ex.child.text ?? undefined) : ex.text ? () => ex.text : null;
    const app = createSSRApp({ render: () => h(Vue[el.name], props, slot ? { default: slot } : undefined) });
    return renderToString(app);
  },
  svelte: async (el, ex) => {
    const props = { ...ex.props };
    if (ex.child) props.children = createRawSnippet(() => ({ render: () => childHtml(ex.child) }));
    else if (ex.text) props.children = createRawSnippet(() => ({ render: () => escape(ex.text) }));
    return renderSvelte(Svelte[el.name], { props }).body;
  },
});

export const renderers = makeRenderers({ React, Vue, Svelte });
