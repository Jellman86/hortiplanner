<script lang="ts">
  import CircleHelp from "@lucide/svelte/icons/circle-help";
  import { i18n } from "../lib/i18n";
  import {
    cancelPendingTooltip,
    focusCameFromPointer,
    hideTooltip,
    isTooltipOpenFor,
    notePress,
    scheduleHoverTooltip,
    showTooltip,
    toggleTooltip,
    tooltipState,
  } from "../lib/tooltip.svelte";

  let { topic, text }: { topic: string; text: string } = $props();

  let buttonEl = $state<HTMLButtonElement | null>(null);

  const open = $derived(isTooltipOpenFor(buttonEl));

  $effect(() => {
    const el = buttonEl;
    return () => {
      if (el) {
        hideTooltip(el);
      }
    };
  });

  function onPointerEnter(event: PointerEvent) {
    if (!buttonEl || event.pointerType === "touch") {
      return;
    }
    scheduleHoverTooltip(buttonEl, text);
  }

  function onPointerLeave() {
    if (!buttonEl) {
      return;
    }
    cancelPendingTooltip(buttonEl);
    if (tooltipState.trigger === buttonEl && tooltipState.source === "hover") {
      hideTooltip(buttonEl);
    }
  }

  function onPointerDown() {
    notePress("pointer");
    if (buttonEl) {
      cancelPendingTooltip(buttonEl);
    }
  }

  function onFocusIn() {
    if (buttonEl && !focusCameFromPointer()) {
      showTooltip(buttonEl, text, "focus");
    }
  }

  function onFocusOut() {
    if (!buttonEl) {
      return;
    }
    cancelPendingTooltip(buttonEl);
    if (tooltipState.trigger === buttonEl && tooltipState.source === "focus") {
      hideTooltip(buttonEl);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (
      event.key === "Escape" &&
      buttonEl &&
      tooltipState.trigger === buttonEl
    ) {
      hideTooltip(buttonEl);
    }
  }

  function onClick(event: MouseEvent) {
    event.stopPropagation();
    if (!buttonEl) {
      return;
    }
    toggleTooltip(buttonEl, text, event.detail === 0);
  }
</script>

<button
  bind:this={buttonEl}
  type="button"
  class="icon-button help-tip no-print"
  aria-label={i18n.t(i18n.m.nav.helpTip.explainAria, { topic })}
  aria-expanded={open}
  onpointerenter={onPointerEnter}
  onpointerleave={onPointerLeave}
  onpointerdown={onPointerDown}
  onfocusin={onFocusIn}
  onfocusout={onFocusOut}
  onkeydown={onKeyDown}
  onclick={onClick}
>
  <CircleHelp size={15} aria-hidden="true" />
</button>

<style>
  button.icon-button.help-tip,
  :global(.with-sidebar .row) > button.icon-button.help-tip {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    align-self: center;
    width: 1.85rem;
    min-width: 1.85rem;
    height: 1.85rem;
    min-height: 1.85rem;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--border) 68%, var(--line));
    border-radius: 999px;
    background: var(--surface);
    color: var(--muted);
    box-shadow: var(--shadow);
    line-height: 1;
    cursor: pointer;
    vertical-align: middle;
  }

  button.icon-button.help-tip::after {
    content: "";
    position: absolute;
    inset: -0.42rem;
    border-radius: 999px;
  }

  button.icon-button.help-tip:hover:not(:disabled),
  button.icon-button.help-tip[aria-expanded="true"],
  button.icon-button.help-tip[aria-expanded="true"]:hover:not(:disabled),
  :global(.with-sidebar .row)
    > button.icon-button.help-tip:hover:not(:disabled),
  :global(.with-sidebar .row)
    > button.icon-button.help-tip[aria-expanded="true"] {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  @media print {
    button.icon-button.help-tip {
      display: none !important;
    }
  }
</style>
