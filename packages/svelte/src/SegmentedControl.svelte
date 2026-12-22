<script>
  // Segmented control. options: [{ value, label }]; bind:value holds the selected value; onchange(value).
  // label names the group for screen readers.
  import IconText from "./IconText.svelte";
  let { label, options, value = $bindable(), onchange, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-segmented", className]} role="group" aria-label={label}>
  {#each options as option (option.value)}
    <button
      type="button"
      class="jn-segmented__option"
      data-value={option.value}
      aria-pressed={option.value === value ? "true" : "false"}
      onclick={() => { value = option.value; onchange?.(option.value); }}
    ><IconText icons={option}>{option.label}</IconText></button>
  {/each}
</div>
