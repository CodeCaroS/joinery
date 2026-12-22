<script>
  // Card: one item of a collection. title links to href; the link covers the card, the actions snippet
  // and children stay usable above it. image: { src, alt? } (alt "" by default: the title names it);
  // price is shown large; comparePrice is crossed out beside it, with compareLabel read before it.
  // Without a picture the card shows emptyText. duration is shown on the picture. ratio: landscape | portrait | square.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  let { id, title, href, image, duration, durationLabel = "Duration", meta, price, comparePrice, compareLabel = "Before", level = 3, ratio = "landscape",
        emptyText = "No preview", actions, class: className, children, ...rest } = $props();
</script>

<article {...rest} class={["jn-card", ratio !== "landscape" && `jn-card--${ratio}`, className]} aria-labelledby="{id}-title">
  <div class="jn-card__media">
    {#if image}<img class="jn-card__image" src={image.src} alt={image.alt ?? ""} loading="lazy" decoding="async" />{:else}<span class="jn-card__empty">{emptyText}</span>{/if}
    {#if duration}<span class="jn-card__duration"><span class="jn-sr">{`${durationLabel} `}</span>{duration}</span>{/if}
  </div>
  <svelte:element this={`h${level}`} class="jn-card__title" id="{id}-title">{#if href}<a class="jn-card__link" href={safeHref(href)}>{title}</a>{:else}{title}{/if}</svelte:element>
  {#if meta}<p class="jn-card__meta">{meta}</p>{/if}
  {#if price}<p class="jn-card__price"><strong class="jn-card__amount">{price}</strong>{#if comparePrice}<s class="jn-card__compare"><span class="jn-sr">{`${compareLabel} `}</span>{comparePrice}</s>{/if}</p>{/if}
  {#if children}<div class="jn-card__body">{@render children()}</div>{/if}
  {#if actions}<div class="jn-card__actions">{@render actions()}</div>{/if}
</article>
