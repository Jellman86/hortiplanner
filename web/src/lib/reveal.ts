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
