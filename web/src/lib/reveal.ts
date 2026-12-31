/**
 * Brings a message into view when it appears or changes, so pressing a button further down the page never
 * looks as if nothing happened. Does nothing when there are no words, or when it can already be seen.
 */
export function reveal(node: HTMLElement, words: string) {
  const show = (text: string) => {
    if (!text) {
      return;
    }
    const { top, bottom } = node.getBoundingClientRect();
    // The top bar and the phone's bottom bar each cover up to about 5rem.
    if (top < 80 || bottom > window.innerHeight - 80) {
      node.scrollIntoView?.({ block: "center" });
    }
  };
  show(words);
  return { update: show };
}

/**
 * For something that mustn't be missed, such as a key that is shown once: brings it to the top of the screen and
 * moves reading to its heading, wherever on the page the button was. The heading needs tabindex="-1".
 */
export function takeThere(node: HTMLElement) {
  node.scrollIntoView?.({ block: "start" });
  node
    .querySelector<HTMLElement>(':is(h2, h3)[tabindex="-1"]')
    ?.focus({ preventScroll: true });
}

/**
 * Moves reading to a question that has just opened. It can take the focus only until it loses it: Safari would
 * otherwise focus the whole group whenever a button inside is pressed, and scroll that button out from under the finger.
 */
export function focusGroup(node: HTMLElement | undefined) {
  if (!node) return;
  node.tabIndex = -1;
  node.addEventListener("blur", () => node.removeAttribute("tabindex"), {
    once: true,
  });
  node.focus({ preventScroll: true });
}
