<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import Printer from "@lucide/svelte/icons/printer";
  import type { Snippet } from "svelte";
  import { tooltip } from "../lib/tooltip.svelte";
  import HelpTip from "./HelpTip.svelte";

  // One shared page header everywhere: title (and optional ? help) on the left,
  // one green primary action button (such as "+ Add…") on the right at every width.
  let {
    title,
    helpTopic = "",
    helpText = "",
    subtitle = "",
    actionLabel = "",
    actionIcon = "plus",
    actionExpanded,
    actionDisabled = false,
    actionHidden = false,
    actionTooltip = "",
    onAction,
    extra,
    meta,
    level = 1,
    headingEl = $bindable<HTMLHeadingElement | null | undefined>(undefined),
    actionEl = $bindable<HTMLButtonElement | null | undefined>(undefined),
  }: {
    title: string;
    helpTopic?: string;
    helpText?: string;
    subtitle?: string;
    actionLabel?: string;
    actionIcon?: "plus" | "print" | "none";
    actionExpanded?: boolean;
    actionDisabled?: boolean;
    actionHidden?: boolean;
    actionTooltip?: string;
    onAction?: () => void;
    extra?: Snippet;
    meta?: Snippet;
    level?: 1 | 2;
    headingEl?: HTMLHeadingElement | null;
    actionEl?: HTMLButtonElement | null;
  } = $props();
</script>

<header class="page-header">
  <div class="page-header-row">
    <div class="page-header-main">
      <div class="page-header-title">
        {#if level === 2}
          <h2 tabindex="-1" bind:this={headingEl}>{title}</h2>
        {:else}
          <h1 tabindex="-1" bind:this={headingEl}>{title}</h1>
        {/if}
        {#if helpText}
          <HelpTip topic={helpTopic || title} text={helpText} />
        {/if}
      </div>
      {@render meta?.()}
    </div>

    {#if actionLabel || extra}
      <div class="page-header-actions no-print">
        {@render extra?.()}
        {#if actionLabel && onAction}
          <button
            type="button"
            bind:this={actionEl}
            class="page-header-primary"
            class:panel-toggle={actionExpanded !== undefined}
            class:action-hidden={actionHidden}
            aria-expanded={actionHidden ? undefined : actionExpanded}
            aria-hidden={actionHidden ? "true" : undefined}
            tabindex={actionHidden ? -1 : undefined}
            disabled={actionDisabled}
            use:tooltip={actionHidden ? "" : actionTooltip}
            onclick={onAction}
          >
            {#if actionIcon === "plus"}
              <Plus size={16} aria-hidden="true" />
            {:else if actionIcon === "print"}
              <Printer size={16} aria-hidden="true" />
            {/if}
            {actionLabel}
          </button>
        {/if}
      </div>
    {/if}
  </div>

  {#if subtitle}
    <p class="muted page-header-subtitle">{subtitle}</p>
  {/if}
</header>

<style>
  .page-header {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
  }

  .page-header-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.9rem;
    min-width: 0;
    min-height: 2.75rem;
  }

  .page-header-main {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* The ? stays beside the title, however many lines the title takes, and never drops to a line of its own. */
  .page-header-title {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-width: 0;
    max-width: 100%;
  }

  .page-header-title :is(h1, h2) {
    margin: 0;
    min-width: 0;
    overflow-wrap: break-word;
  }

  .page-header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    flex: 0 1 auto;
    max-width: 100%;
  }

  .page-header-actions :global(button) {
    width: auto;
    flex: 0 1 auto;
    min-height: 2.75rem;
    padding: 0.4rem 0.75rem;
  }

  .page-header-primary {
    min-height: 2.75rem;
    padding: 0.4rem 0.8rem;
    width: auto;
    flex: 0 1 auto;
  }

  .page-header-primary.action-hidden {
    visibility: hidden;
    pointer-events: none;
  }

  @media (max-width: 899.98px) {
    .page-header-primary {
      order: -1;
    }

    /* On a phone the button often has a line of its own, which would be left as an empty gap above the form. */
    .page-header-primary.action-hidden {
      display: none;
    }
  }

  .page-header-subtitle {
    margin: 0;
    max-width: var(--page-focused);
  }

  @media (min-width: 900px) {
    .page-header-row {
      min-height: var(--target);
    }

    .page-header-actions :global(button) {
      min-height: var(--target);
      padding: 0.45rem 0.9rem;
    }

    .page-header-primary {
      min-height: var(--target);
      padding: 0.45rem 1.05rem;
    }
  }
</style>
