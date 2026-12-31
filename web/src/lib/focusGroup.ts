/**
 * Moves the focus to a group of controls, such as a question that has just opened, so the keyboard and a screen reader
 * carry on from there. The group can only take the focus from here: Safari gives it to a group that can always take it
 * whenever a button inside is pressed, and scrolls the group into view, so the button slides from under the finger and
 * nothing happens.
 */
export function focusGroup(
  group: HTMLElement | null | undefined,
  options?: FocusOptions,
) {
  if (!group) return;
  group.tabIndex = -1;
  group.addEventListener("blur", () => group.removeAttribute("tabindex"), {
    once: true,
  });
  group.focus(options);
}
