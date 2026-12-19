<script>
  // Skip link: the first focusable element of the page; jumps to the element with id target (default "main").
  let { target = "main", label = "Skip to content", class: className, ...rest } = $props();
</script>

<a {...rest} class={["jn-skip", className]} href="#{target}">{label}</a>
