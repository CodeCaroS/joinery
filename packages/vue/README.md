# @codecaros/joinery-vue

joinery components for Vue 3. Compiled to plain JavaScript, no `.vue` tooling needed.

```sh
npm install @codecaros/joinery-vue
```

```vue
<script setup>
import "@codecaros/joinery-core/joinery.css";
import { HoldButton } from "@codecaros/joinery-vue";
</script>
<template>
  <HoldButton @confirm="removeAll">Delete all</HoldButton>
</template>
```

Every component, rule and relation is documented at https://github.com/CodeCaroS/joinery. MIT license.
