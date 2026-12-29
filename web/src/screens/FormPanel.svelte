<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import { tick, type Snippet } from "svelte";
  import { i18n } from "../lib/i18n";

  // Keeps add/edit forms behind a button at every width so lists come first.
  // When PageHeader renders the green "+ Add…" button, pass hideTrigger so only one button toggles the form.
  let {
    label,
    open = $bindable(false),
    hideTrigger = false,
    returnFocusTo = null,
    children,
  }: {
    label: string;
    open?: boolean;
    hideTrigger?: boolean;
    returnFocusTo?: HTMLElement | null;
    children: Snippet;
  } = $props();

  let body = $state<HTMLDivElement | null>(null);
  let wasOpen = false;

  $effect(() => {
    const isOpen = open;
    if (isOpen && !wasOpen) {
      wasOpen = true;
      void tick().then(() => {
        // The cursor goes to the first box, ready to type, unless the screen has already put it somewhere in the form.
        if (!body || body.contains(document.activeElement)) return;
        body
          .querySelector<HTMLElement>(
            "input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
          )
          ?.focus({ preventScroll: true });
        body.scrollIntoView?.({ block: "nearest" });
      });
    } else if (!isOpen && wasOpen) {
      wasOpen = false;
      const target = returnFocusTo;
      if (target) {
        void tick().then(() => {
          if (target.isConnected && !target.hasAttribute("aria-hidden")) {
            target.focus();
          }
        });
      }
    }
  });
</script>

{#if !hideTrigger}
  <button
    type="button"
    class={open ? "secondary panel-toggle" : "panel-toggle"}
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    {#if !open}<Plus size={16} aria-hidden="true" />{/if}
    {open ? i18n.m.nav.formPanel.hideForm : label}
  </button>
{/if}
{#if open}
  <div class="panel-body" bind:this={body}>
    {@render children()}
  </div>
{/if}
