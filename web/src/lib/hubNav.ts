import { getContext, setContext } from "svelte";
import type { HubPage } from "./sections";

// How a page's row of buttons opens its neighbours, set once by the app's shell so pages needn't be told.
export type HubNavContext = {
  open: (page: HubPage) => void;
  isOwner: boolean;
  atBench: boolean;
};

export const hubNavKey = Symbol("hub-nav");

export const setHubNav = (context: HubNavContext) =>
  setContext(hubNavKey, context);

export const getHubNav = () => getContext<HubNavContext | undefined>(hubNavKey);
