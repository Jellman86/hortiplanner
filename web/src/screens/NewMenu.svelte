<script lang="ts">
  import { helpCopy } from "../lib/helpCopy";
  import { i18n } from "../lib/i18n";
  import { tooltip } from "../lib/tooltip.svelte";
  import Plus from "@lucide/svelte/icons/plus";
  import X from "@lucide/svelte/icons/x";
  import { groupNewItems, type NewItem, type NewItemId } from "../lib/newItems";

  let {
    items,
    onPick,
    variant,
  }: {
    items: NewItem[];
    onPick: (id: NewItemId) => void;
    variant: "bar" | "dock";
  } = $props();

  const id = $derived(`new-menu-${variant}`);
  const groups = $derived(groupNewItems(items));
  let trigger = $state<HTMLButtonElement>();
  let panel = $state<HTMLDivElement>();
  let expanded = $state(false);

  function entries() {
    return [
      ...(panel?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? []),
    ];
  }

  function open() {
    if (!trigger || !panel || !items.length) return;
    const rect = trigger.getBoundingClientRect();
    panel.style.setProperty("--new-top", `${rect.bottom + 8}px`);
    // Measured from the page's own edge, as innerWidth counts the scrollbar too.
    const edge = document.documentElement.getBoundingClientRect().right;
    panel.style.setProperty("--new-right", `${edge - rect.right}px`);
    panel.showPopover();
    expanded = true;
    entries()[0]?.focus();
  }

  function close(restore = true) {
    panel?.hidePopover();
    expanded = false;
    if (restore) trigger?.focus();
  }

  function toggle() {
    if (panel?.matches(":popover-open")) close();
    else open();
  }

  function keydown(event: KeyboardEvent) {
    if (!trigger?.getClientRects().length) return;
    const isOpen = panel?.matches(":popover-open") ?? false;
    // A tip showing on another button takes Escape first, and the same press closes the menu too.
    if (event.defaultPrevented && !(isOpen && event.key === "Escape")) return;
    const target = event.target;
    if (panel && isOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab") {
        // Let the browser move from the trigger in the requested direction.
        close();
      } else if (target instanceof Node && panel.contains(target)) {
        const buttons = entries();
        const active = buttons.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const next = {
          ArrowDown: (active + 1) % buttons.length,
          ArrowUp: (active + buttons.length - 1) % buttons.length,
          Home: 0,
          End: buttons.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        buttons[next]?.focus();
      }
      return;
    }
    if (
      event.key.toLowerCase() !== "n" ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.repeat ||
      event.isComposing ||
      document.querySelector("dialog:modal") ||
      (target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, select, [role=textbox]")))
    )
      return;
    event.preventDefault();
    open();
  }
</script>

<svelte:window onkeydown={keydown} />

<button
  type="button"
  bind:this={trigger}
  class={variant === "bar" ? "icon-button topbar-new" : "dock-new"}
  aria-label={i18n.m.nav.newMenu.triggerAria}
  aria-haspopup="menu"
  aria-expanded={expanded}
  aria-controls={id}
  aria-keyshortcuts="N"
  use:tooltip={variant === "bar" ? helpCopy.topbar.new : ""}
  onclick={toggle}
>
  {#if variant === "bar"}
    <Plus size={17} aria-hidden="true" /><span class="topbar-words">
      {i18n.m.nav.newMenu.barLabel}
    </span>
    <kbd class="topbar-search-kbd" aria-hidden="true" data-shortcut="N"></kbd>
  {:else}
    <span class="bottom-nav-icon" aria-hidden="true"><Plus size={21} /></span>
    <span>{i18n.m.nav.newMenu.dockLabel}</span>
  {/if}
</button>

<div
  bind:this={panel}
  popover="auto"
  class="new-menu"
  class:new-sheet={variant === "dock"}
  data-groups={groups.length}
  ontoggle={() => {
    const open = panel?.matches(":popover-open") ?? false;
    if (expanded && !open && document.activeElement === document.body)
      trigger?.focus();
    expanded = open;
  }}
  onfocusout={(event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && next !== trigger && !panel?.contains(next))
      close(false);
  }}
>
  <div class="new-menu-head">
    <h2 id={`${id}-title`}>{i18n.m.nav.newMenu.heading}</h2>
    {#if variant === "dock"}
      <button
        type="button"
        class="icon-button new-menu-close"
        aria-label={i18n.m.nav.newMenu.closeAria}
        onclick={() => close()}
      >
        <X size={20} aria-hidden="true" />
      </button>
    {/if}
  </div>
  <div {id} class="new-menu-groups" role="menu" aria-labelledby={`${id}-title`}>
    {#each groups as { group, label, items: groupItems } (group)}
      <div
        role="group"
        aria-label={label}
        class="new-item-group"
        class:new-item-lists={group === "Lists"}
      >
        <p class="new-group-title" aria-hidden="true">{label}</p>
        {#each groupItems as item (item.id)}
          <button
            type="button"
            class="secondary new-item"
            role="menuitem"
            tabindex="-1"
            onclick={() => {
              close();
              onPick(item.id);
            }}
          >
            <item.icon size={18} aria-hidden="true" />
            <span>
              <strong>{item.label}</strong>{#if item.hint}<small>
                  {item.hint}
                </small>{/if}
            </span>
          </button>
        {/each}
      </div>
    {/each}
  </div>
</div>
