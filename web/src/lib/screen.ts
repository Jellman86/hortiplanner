import { MediaQuery } from "svelte/reactivity";

/** A phone's width, where the most useful things come first and the rest waits behind a button. */
export const phone = new MediaQuery("(max-width: 639.98px)");

/** A finger rather than a mouse: a phone or a tablet, whose own camera is the quickest way to read a label. */
export const touch = new MediaQuery("(pointer: coarse)");
