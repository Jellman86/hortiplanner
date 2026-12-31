/**
 * For a `.table-scroll-shell` around a `.table-wrap`: fades the edge that has more columns past it. DataTable does the
 * same for its own tables; this is for a table written by hand.
 */
export function scrollEdges(shell: HTMLElement) {
  const wrap = shell.querySelector<HTMLElement>(".table-wrap");
  if (!wrap) return;

  const sync = () => {
    const more = wrap.scrollWidth - wrap.clientWidth;
    shell.classList.toggle("can-scroll-left", wrap.scrollLeft > 2);
    shell.classList.toggle(
      "can-scroll-right",
      more > 2 && wrap.scrollLeft < more - 2,
    );
  };

  sync();
  wrap.addEventListener("scroll", sync, { passive: true });
  const sizes =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
  sizes?.observe(wrap);
  if (wrap.firstElementChild) sizes?.observe(wrap.firstElementChild);

  return {
    destroy() {
      wrap.removeEventListener("scroll", sync);
      sizes?.disconnect();
    },
  };
}
