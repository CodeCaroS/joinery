// Renders a component on the server in each framework, from the same example props.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { render as renderSvelte } from "svelte/server";
import { createRawSnippet } from "svelte";
import * as React from "@joinery/react";
import * as Vue from "@joinery/vue";
import * as Svelte from "@joinery/svelte";

const escape = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const renderers = {
  react: async (el, ex) => renderToStaticMarkup(createElement(React[el.name], ex.props, ex.text)),
  vue: async (el, ex) => {
    const props = { ...ex.props };
    if (el.model && el.model in props) { props.modelValue = props[el.model]; delete props[el.model]; }
    const app = createSSRApp({ render: () => h(Vue[el.name], props, ex.text ? { default: () => ex.text } : undefined) });
    return renderToString(app);
  },
  svelte: async (el, ex) => {
    const props = { ...ex.props };
    if (ex.text) props.children = createRawSnippet(() => ({ render: () => escape(ex.text) }));
    return renderSvelte(Svelte[el.name], { props }).body;
  },
};
