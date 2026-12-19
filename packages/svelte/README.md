# @codecaros/joinery-svelte

joinery components for Svelte 5. Ships the `.svelte` sources, as Svelte libraries do; your Svelte build compiles them.

```sh
npm install @codecaros/joinery-svelte
```

```svelte
<script>
  import "@codecaros/joinery-core/joinery.css";
  import { HoldButton } from "@codecaros/joinery-svelte";
</script>
<HoldButton onconfirm={removeAll}>Delete all</HoldButton>
```

Every component, rule and relation is documented at https://github.com/CodeCaroS/joinery. MIT license.
