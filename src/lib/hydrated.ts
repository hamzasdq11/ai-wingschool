import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False while rendering static HTML and on the matching first client render,
 *  true straight after. For anything that depends on today's date or the URL,
 *  which the build can't know. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
