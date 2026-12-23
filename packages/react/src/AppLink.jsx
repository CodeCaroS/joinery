import { isAppLink, safeHref } from "@codecaros/joinery-core/behaviors/url.js";

let Router = null;

/**
 * The component that draws every link to a page of the app, so a client-side router can handle it. It gets
 * href, className, children and the aria attributes. Call it once, before the first render (on the server too).
 * Links to other sites and to a place on the same page stay plain <a>. null goes back to <a> everywhere.
 */
export function setLink(component) { Router = component; }

/** A link inside a component: the app's link component or a plain <a>. href passes safeHref. */
export function AppLink({ href, ...rest }) {
  const As = Router && isAppLink(href) ? Router : "a";
  return <As {...rest} href={safeHref(href)} />;
}
