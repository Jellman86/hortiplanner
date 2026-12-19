<script lang="ts">
  import Printer from "@lucide/svelte/icons/printer";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import type { NewItem, NewItemId } from "../../lib/newItems";

  let {
    items,
    onPick,
    onPrint,
  }: {
    items: NewItem[];
    onPick: (id: NewItemId) => void;
    onPrint?: () => void;
  } = $props();
  const shortcuts = $derived(
    items.filter(
      (item) => item.group === "Growing" || item.id === "supplier-invoice",
    ),
  );
</script>

<section class="home-launchers" aria-labelledby="start-something-new">
  <h2 class="home-col-heading" id="start-something-new">Start something new</h2>
  <div class="shortcuts">
    {#each shortcuts as item (item.id)}
      <button
        type="button"
        class="secondary new-item"
        use:tooltip={item.hint ?? item.label}
        onclick={() => onPick(item.id)}
      >
        <item.icon size={18} aria-hidden="true" />
        <span>
          {item.label}{#if item.hint}<span class="visually-hidden">
              {item.hint}
            </span>{/if}
        </span>
      </button>
    {/each}
    {#if onPrint}
      <button
        type="button"
        class="secondary new-item"
        use:tooltip={helpCopy.home.printSheets}
        onclick={onPrint}
      >
        <Printer size={18} aria-hidden="true" />Print labels on A4
      </button>
    {/if}
  </div>
</section>

<style>
  .shortcuts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45rem;
    margin-top: 0.55rem;
  }
  .shortcuts .new-item {
    min-height: max(44px, var(--target));
    padding: 0.5rem 0.65rem;
    align-items: center;
    font-size: 0.9rem;
    line-height: 1.25;
    gap: 0.45rem;
  }
  .shortcuts .new-item:last-child:nth-child(odd) {
    grid-column: 1/-1;
  }
  .new-item :global(svg) {
    margin: 0;
  }
</style>
