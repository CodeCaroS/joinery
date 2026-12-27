<script>
  // Numbered pages. With href (a template like "?page={page}") pages are links; without it they are
  // buttons and onchange gets the page number. The current page has aria-current="page".
  import { pageWindow, fill } from "@codecaros/joinery-core/behaviors/pages.js";
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import IconText from "./IconText.svelte";
  const TEXTS = { label: "Pages", previous: "Previous", next: "Next", page: "Page {page}", gap: "more pages" };
  let { page = 1, count = 1, href, around = 1, texts, iconStart, iconEnd, onchange, class: className, ...rest } = $props();
  const t = $derived({ ...TEXTS, ...texts });
  const items = $derived(pageWindow(page, count, around).map((n, i) => (n === "gap" ? { gap: true, key: `gap${i}` } : { n, key: n })));
  const off = n => n < 1 || n > count;
  // A button at the end stays a button, so it keeps the focus when the last page is reached with it.
  const go = n => { if (!off(n)) onchange?.(n); };
  const url = n => safeHref(fill(href, { page: n }));
</script>

{#snippet step(n, content, rel, icons)}
  {#if href && off(n)}<span class="jn-pagination__link" role="link" aria-disabled="true"><IconText {icons}>{content}</IconText></span>
  {:else if href}<a class="jn-pagination__link" {rel} href={url(n)}><IconText {icons}>{content}</IconText></a>
  {:else}<button class="jn-pagination__link" type="button" data-page={off(n) ? undefined : n} aria-disabled={off(n) ? "true" : undefined} onclick={() => go(n)}><IconText {icons}>{content}</IconText></button>{/if}
{/snippet}

<nav {...rest} class={["jn-pagination", className]} aria-label={t.label}>
  <ul class="jn-pagination__list">
    <li>{@render step(page - 1, t.previous, "prev", { iconStart })}</li>
    {#each items as item (item.key)}
      <li>
        {#if item.gap}<span class="jn-pagination__gap"><span aria-hidden="true">…</span><span class="jn-sr">{t.gap}</span></span>
        {:else if href}<a class="jn-pagination__link" href={url(item.n)} aria-label={fill(t.page, { page: item.n })}
          aria-current={item.n === page ? "page" : undefined}>{item.n}</a>
        {:else}<button class="jn-pagination__link" type="button" data-page={item.n} aria-label={fill(t.page, { page: item.n })}
          aria-current={item.n === page ? "page" : undefined} onclick={() => onchange?.(item.n)}>{item.n}</button>{/if}
      </li>
    {/each}
    <li>{@render step(page + 1, t.next, "next", { iconEnd })}</li>
  </ul>
</nav>
