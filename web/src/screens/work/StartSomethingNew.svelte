<script lang="ts">
  import Printer from "@lucide/svelte/icons/printer";
  import { i18n } from "../../lib/i18n";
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
  <h2 class="home-col-heading" id="start-something-new">
    {i18n.m.home.startSomethingNew.heading}
  </h2>
  <div class="shortcuts">
    {#each shortcuts as item (item.id)}
      <button
        type="button"
        class="secondary new-item"
        onclick={() => onPick(item.id)}
      >
        <item.icon size={18} aria-hidden="true" />
        <span class="new-item-copy">
          <strong>{item.label}</strong>
          {#if item.hint}
            <small class="new-item-hint">{item.hint}</small>
          {/if}
        </span>
      </button>
    {/each}
    {#if onPrint}
      <button type="button" class="secondary new-item" onclick={onPrint}>
        <Printer size={18} aria-hidden="true" />
        <span class="new-item-copy">
          <strong>{i18n.m.home.startSomethingNew.printLabelsA4}</strong>
          <small class="new-item-hint">
            {i18n.m.home.startSomethingNew.printLabelsA4Hint}
          </small>
        </span>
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
    padding: 0.55rem 0.65rem;
    align-items: flex-start;
    justify-content: flex-start;
    text-align: left;
    font-size: 0.9rem;
    line-height: 1.25;
    gap: 0.5rem;
  }
  .shortcuts .new-item:last-child:nth-child(odd) {
    grid-column: 1/-1;
  }
  .new-item :global(svg) {
    flex: 0 0 auto;
    margin-top: 0.1rem;
  }
  .new-item-copy {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }
  .new-item-copy strong {
    font-weight: 600;
  }
  .new-item-hint {
    font-size: 0.78rem;
    font-weight: 400;
    color: var(--muted);
    line-height: 1.3;
  }
</style>
