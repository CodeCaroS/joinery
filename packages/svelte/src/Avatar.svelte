<script>
  // Avatar: a person's picture, or their initials when there is none or it fails to load. name is read as the
  // avatar's name (role=img); the picture has empty alt. decorative hides it when the name is right beside it.
  // size "m" (44px) or "s" (24px).
  import { untrack } from "svelte";
  import { initials, imageFailed } from "@codecaros/joinery-core/behaviors/avatar.js";
  let { name, src, size = "m", decorative = false, class: className, ...rest } = $props();
  let failed = $state(false);
  let img = $state();
  // A new picture gets a new chance; one that failed before hydration is caught here. The error listener is
  // added from script: an onerror attribute would make Svelte's server HTML carry an inline handler (CSP).
  // Only src triggers it: img turning null after a failure must not reset failed.
  $effect(() => { src; failed = untrack(() => imageFailed(img)); });
  $effect(() => {
    const el = img; // img is set to null when the picture is removed; tear down on the element itself
    if (!el) return;
    const fail = () => { failed = true; };
    el.addEventListener("error", fail);
    return () => el.removeEventListener("error", fail);
  });
</script>

<span {...rest} class={["jn-avatar", size !== "m" && `jn-avatar--${size}`, className]} role={decorative ? undefined : "img"}
  aria-label={decorative ? undefined : name} aria-hidden={decorative ? "true" : undefined}>
  <span class="jn-avatar__initials" aria-hidden="true">{initials(name)}</span>
  {#if src && !failed}<img bind:this={img} class="jn-avatar__img" {src} alt="" loading="lazy" decoding="async" />{/if}
</span>
