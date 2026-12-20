<script>
  // Consent banner. Reject and Accept are the same kind of button, side by side: refusing is as easy as agreeing.
  // Choose shows one unchecked box per purpose. ondecide gets the ids agreed to ([] for Reject all). It sits in
  // the page, not over it, so the imprint and privacy policy stay reachable; nothing that tracks may load before.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import Button from "./Button.svelte";
  import Checkbox from "./Checkbox.svelte";

  let { id, title, text, purposes = [], privacyHref, texts, ondecide, class: className, ...rest } = $props();
  const t = $derived({ reject: "Reject all", accept: "Accept all", choose: "Choose", save: "Save choice", privacy: "Privacy policy", purposes: "Purposes", ...texts });
  let choosing = $state(false);
  let chosen = $state([]);
  let root;
  // Choose replaces itself with Save choice: focus goes to the first purpose, the same in every framework.
  $effect(() => { if (choosing) root?.querySelector(".jn-check__input")?.focus(); });
  const toggle = (pid, on) => { chosen = on ? [...chosen, pid] : chosen.filter(x => x !== pid); };
  const all = () => purposes.map(p => p.id);
</script>

<section {...rest} bind:this={root} class={["jn-consent", className]} aria-labelledby="{id}-title" data-save-label={purposes.length ? t.save : undefined}>
  <h2 class="jn-consent__title" id="{id}-title">{title}</h2>
  <p class="jn-consent__text">{text}{#if privacyHref}{" "}<a class="jn-consent__link" href={safeHref(privacyHref)}>{t.privacy}</a>{/if}</p>
  {#if purposes.length}
    <ul class="jn-consent__purposes" aria-label={t.purposes} hidden={!choosing}>
      {#each purposes as p (p.id)}
        <li><Checkbox id="{id}-{p.id}" label={p.label} hint={p.hint} checked={chosen.includes(p.id)} onchange={on => toggle(p.id, on)} /></li>
      {/each}
    </ul>
  {/if}
  <div class="jn-consent__actions">
    <Button variant="secondary" onclick={() => ondecide?.([])}>{t.reject}</Button>
    <Button variant="secondary" onclick={() => ondecide?.(all())}>{t.accept}</Button>
    {#if purposes.length}
      {#if choosing}
        <Button variant="quiet" onclick={() => ondecide?.(all().filter(x => chosen.includes(x)))}>{t.save}</Button>
      {:else}
        <Button variant="quiet" onclick={() => { choosing = true; }}>{t.choose}</Button>
      {/if}
    {/if}
  </div>
</section>
