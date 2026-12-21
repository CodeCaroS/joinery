<script>
  // ImageGrid: pictures in even rows, all cropped to one ratio (default "4/3"), with an optional caption
  // under each. items: [{ src, alt, caption? }]. alt says what the picture shows; leave it "" only when the
  // caption already says everything. label names the list for screen readers. The columns follow the width.
  import { ratioClass } from "@codecaros/joinery-core/behaviors/ratio.js";
  let { items, label, ratio = "4/3", eager = 0, class: className, ...rest } = $props();
</script>

{#if items?.length}
<ul {...rest} class={["jn-image-grid", className]} role="list" aria-label={label}>
  {#each items as item, i (i)}
    <li>
      <figure class="jn-image-grid__item">
        <div class={["jn-ratio", `jn-ratio--${ratioClass(ratio, "4/3")}`]}><img src={item.src} alt={item.alt ?? ""} loading={i < eager ? undefined : "lazy"} decoding="async" /></div>
        {#if item.caption}<figcaption class="jn-image-grid__caption">{item.caption}</figcaption>{/if}
      </figure>
    </li>
  {/each}
</ul>
{/if}
