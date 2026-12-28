/** Whether this device got an answer from Hortiplanner last time it asked, and if not, whether it has a signal at all. */
export type Reach = "ok" | "noSignal" | "cantReach";

/** After a request that got no answer. A phone can hold on to a signal too weak to use, so only "no network" counts. */
export const reachAfterFailure = (
  online = globalThis.navigator?.onLine,
): Reach => (online === false ? "noSignal" : "cantReach");
