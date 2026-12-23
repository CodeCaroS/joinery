import { h } from "vue";
import { isAppLink, safeHref } from "@codecaros/joinery-core/behaviors/url.js";

let Router = null;

/**
 * The component that draws every link to a page of the app, so a client-side router can handle it. It gets
 * href, class, the default slot and the aria attributes. Call it once, before the first render (on the server
 * too). Links to other sites and to a place on the same page stay plain <a>. null goes back to <a> everywhere.
 */
export function setLink(component) { Router = component; }

/** A link inside a component: the app's link component or a plain <a>. href passes safeHref. */
export const AppLink = (_, { attrs, slots }) => {
  const props = { ...attrs, href: safeHref(attrs.href) };
  return Router && isAppLink(attrs.href) ? h(Router, props, slots) : h("a", props, slots.default?.());
};
AppLink.inheritAttrs = false;
