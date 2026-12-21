<script>
  // Separator: a thin line between groups. decorative (the default) keeps it out of the accessibility tree
  // (role=none); decorative={false} when it separates groups that belong together, as in a toolbar or menu
  // (role=separator). vertical draws it upright, for a row of controls. Between sections of text, use <hr>.
  let { decorative = true, vertical = false, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-separator", vertical && "jn-separator--vertical", className]} role={decorative ? "none" : "separator"}
  aria-orientation={!decorative && vertical ? "vertical" : undefined}></div>
