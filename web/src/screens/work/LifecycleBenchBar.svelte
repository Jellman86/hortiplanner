<script lang="ts">
  import FileText from "@lucide/svelte/icons/file-text";
  import PackageCheck from "@lucide/svelte/icons/package-check";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { helpCopy } from "../../lib/helpCopy";
  import type { LifecycleBenchCounts } from "../../lib/lifecycleBench";
  import { tooltip } from "../../lib/tooltip.svelte";

  let {
    counts,
    showBuying = false,
    onOpenPurchases,
    onOpenSeedStock,
    onOpenGrowing,
    onOpenReady,
  }: {
    counts: LifecycleBenchCounts;
    showBuying?: boolean;
    onOpenPurchases?: () => void;
    onOpenSeedStock: () => void;
    onOpenGrowing: () => void;
    onOpenReady: () => void;
  } = $props();

  const buyingValue = $derived(
    counts.buyingWaitingCount > 0
      ? counts.buyingWaitingCount
      : counts.loggedInvoiceCount,
  );
  const buyingWords = $derived(
    counts.buyingWaitingCount > 0
      ? counts.buyingWaitingCount === 1
        ? "plant line waiting"
        : "plant lines waiting"
      : counts.loggedInvoiceCount === 1
        ? "invoice logged"
        : "invoices logged",
  );
</script>

<section
  class="lifecycle-bench-bar"
  class:three-stages={!showBuying || !onOpenPurchases}
  aria-label="Nursery stages"
>
  <div class="bench-stage-grid">
    {#if showBuying && onOpenPurchases}
      <button
        type="button"
        class="secondary bench-stage"
        use:tooltip={helpCopy.home.benchBuying}
        onclick={onOpenPurchases}
      >
        <span class="bench-stage-top">
          <FileText size={16} aria-hidden="true" />
          <span class="bench-stage-name">Buying</span>
        </span>
        <strong class="bench-stage-count">{buyingValue}</strong>
        <span class="bench-stage-sub">{buyingWords}</span>
      </button>
    {/if}

    <button
      type="button"
      class="secondary bench-stage"
      use:tooltip={helpCopy.home.benchSeedStore}
      onclick={onOpenSeedStock}
    >
      <span class="bench-stage-top">
        <PackageOpen size={16} aria-hidden="true" />
        <span class="bench-stage-name">Seed store</span>
      </span>
      <strong class="bench-stage-count">{counts.seedStoreCount}</strong>
      <span class="bench-stage-sub">
        {#if counts.uncertainSeedCount > 0}
          {counts.seedStoreCount === 1
            ? "1 packet"
            : `${counts.seedStoreCount} packets`} · {counts.uncertainSeedCount} to
          check
        {:else}
          {counts.seedStoreCount === 1
            ? "packet ready to sow"
            : "packets ready to sow"}
        {/if}
      </span>
    </button>

    <button
      type="button"
      class="secondary bench-stage"
      use:tooltip={helpCopy.home.benchGrowing}
      onclick={onOpenGrowing}
    >
      <span class="bench-stage-top">
        <Sprout size={16} aria-hidden="true" />
        <span class="bench-stage-name">Growing</span>
      </span>
      <strong class="bench-stage-count">{counts.growingTrayCount}</strong>
      <span class="bench-stage-sub">
        {counts.growingTrayCount === 1 ? "tray growing" : "trays growing"}
      </span>
    </button>

    <button
      type="button"
      class="secondary bench-stage"
      use:tooltip={helpCopy.home.benchReady}
      onclick={onOpenReady}
    >
      <span class="bench-stage-top">
        <PackageCheck size={16} aria-hidden="true" />
        <span class="bench-stage-name">Ready</span>
      </span>
      <strong class="bench-stage-count">{counts.readyTrayCount}</strong>
      <span class="bench-stage-sub">
        {counts.readyTrayCount === 1
          ? "tray ready to sell"
          : "trays ready to sell"}
      </span>
    </button>
  </div>
</section>

<style>
  .lifecycle-bench-bar {
    width: 100%;
    min-width: 0;
    margin-top: 1rem;
  }

  .bench-stage-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .three-stages .bench-stage:last-child {
    grid-column: 1 / -1;
  }

  @container page (min-width: 40rem) {
    .bench-stage-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.7rem;
    }

    .three-stages .bench-stage-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .three-stages .bench-stage:last-child {
      grid-column: auto;
    }
  }

  .bench-stage {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.25rem;
    width: 100%;
    min-width: 0;
    padding: 0.58rem 0.8rem;
    text-align: left;
  }

  .bench-stage-top {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--primary);
    font-size: 0.84rem;
    font-weight: 700;
  }

  .bench-stage-name {
    color: var(--text);
  }

  .bench-stage-count {
    font-family: var(--heading);
    font-size: 1.4rem;
    font-weight: 700;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }

  .bench-stage-sub {
    color: var(--muted);
    font-size: 0.82rem;
    font-weight: 400;
    line-height: 1.3;
  }

  @container page (min-width: 48rem) {
    .lifecycle-bench-bar {
      order: -1;
      margin: 0 0 1.35rem;
    }
    .bench-stage {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 0.12rem 0.5rem;
    }
    .bench-stage-count {
      grid-column: 2;
      grid-row: 1/3;
      font-size: 1.65rem;
    }
    .bench-stage-sub {
      grid-column: 1;
    }
  }
</style>
