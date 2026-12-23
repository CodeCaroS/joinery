# @codecaros/joinery-react

joinery components for React 18 and 19. Plain JavaScript, no JSX tooling needed.

```sh
npm install @codecaros/joinery-react
```

```jsx
import "@codecaros/joinery-core/joinery.css";
import { Button, HoldButton } from "@codecaros/joinery-react";

<HoldButton onConfirm={removeAll}>Delete all</HoldButton>
```

Type declarations are included, and server components (Next.js) can import from it. `setLink()` hands the links to your router, `setIcons()` swaps the icons: see [START.md](https://github.com/CodeCaroS/joinery/blob/main/START.md).

Every component, rule and relation is documented at https://github.com/CodeCaroS/joinery. MIT license.
