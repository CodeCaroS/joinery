import { useCallback } from "react";

/** One ref for the component's own use and the app's (React 19 passes `ref` as a prop). */
export function useRefs(own, given) {
  return useCallback(node => {
    own.current = node;
    const clean = typeof given === "function" ? given(node) : undefined;
    if (given && typeof given === "object") given.current = node;
    if (typeof clean === "function") return () => { own.current = null; clean(); };
  }, [own, given]);
}
