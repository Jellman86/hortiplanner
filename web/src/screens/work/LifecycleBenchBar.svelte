<script lang="ts">
  import FileText from "@lucide/svelte/icons/file-text";
  import PackageCheck from "@lucide/svelte/icons/package-check";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { helpCopy } from "../../lib/helpCopy";
  import { momentLabel } from "../../lib/dates";
  import { formatNumber, i18n } from "../../lib/i18n";
  import type { LifecycleBenchCounts } from "../../lib/lifecycleBench";
  import { tooltip } from "../../lib/tooltip.svelte";

  let {
    counts: known,
    countedAt = null,
    loading = false,
    showBuying = false,
    onOpenPurchases,
    onOpenSeedStock,
    onOpenGrowing,
    onOpenReady,
  }: {
    /** Nothing when they couldn't be fetched and this device has none from before. */
    counts: LifecycleBenchCounts | null;
    /** When they were counted, if that wasn't just now. */
    countedAt?: number | null;
    loading?: boolean;
    showBuying?: boolean;
    onOpenPurchases?: () => void;
    onOpenSeedStock: () => void;
    onOpenGrowing: () => void;
    onOpenReady: () => void;
  } = $props();

  const none: LifecycleBenchCounts = {
    buyingWaitingCount: 0,
    loggedInvoiceCount: 0,
    seedStoreCount: 0,
    uncertainSeedCount: 0,
    growingTrayCount: 0,
    readyTrayCount: 0,
  };
  const counts = $derived(known ?? none);
  /** A dash for a number nobody has, so it can't be read as none. */
  const shown = (value: number) =>
    loading ? "…" : known ? formatNumber(value, i18n.locale) : "–";

  /** Every tray with something in it, which is what its list shows. The ready ones are counted on their own tile too. */
  const liveTrays = $derived(counts.growingTrayCount + counts.readyTrayCount);

  const buyingValue = $derived(
    counts.buyingWaitingCount > 0
      ? counts.buyingWaitingCount
      : counts.loggedInvoiceCount,
  );
  const buyingWords = $derived(
    counts.buyingWaitingCount > 0
      ? i18n.plural(
          i18n.m.home.benchBar.plantLinesWaiting,
          counts.buyingWaitingCount,
        )
      : i18n.plural(
          i18n.m.home.benchBar.invoicesLogged,
          counts.loggedInvoiceCount,
        ),
  );
</script>

<section
  class="lifecycle-bench-bar"
  class:three-stages={!showBuying || !onOpenPurchases}
  aria-label={i18n.m.home.benchBar.regionAria}
  aria-busy={loading || undefined}
>
  {#if !loading && !known}
    <p class="muted bench-counted">
      {i18n.m.home.benchBar.numbersNotKnown}
    </p>
  {:else if countedAt !== null}
    <p class="muted bench-counted">
      {i18n.t(i18n.m.home.benchBar.numbersFrom, {
        when: momentLabel(new Date(countedAt).toISOString()),
      })}
    </p>
  {/if}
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
          <span class="bench-stage-name">{i18n.m.home.benchBar.buying}</span>
        </span>
        <strong class="bench-stage-count">
          {shown(buyingValue)}
        </strong>
        <span class="bench-stage-sub">
          {loading ? i18n.m.common.loading : buyingWords}
        </span>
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
        <span class="bench-stage-name">{i18n.m.home.benchBar.seedStore}</span>
      </span>
      <strong class="bench-stage-count">
        {shown(counts.seedStoreCount)}
      </strong>
      <span class="bench-stage-sub">
        {#if loading}
          {i18n.m.common.loading}
        {:else if counts.uncertainSeedCount > 0}
          {i18n.plural(
            i18n.m.home.benchBar.packetsToCheck,
            counts.seedStoreCount,
            {
              uncertain: formatNumber(counts.uncertainSeedCount, i18n.locale),
            },
          )}
        {:else}
          {i18n.plural(
            i18n.m.home.benchBar.packetsReadyToSow,
            counts.seedStoreCount,
          )}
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
        <span class="bench-stage-name">{i18n.m.home.benchBar.growing}</span>
      </span>
      <strong class="bench-stage-count">
        {shown(liveTrays)}
      </strong>
      <span class="bench-stage-sub">
        {#if loading}
          {i18n.m.common.loading}
        {:else}
          {i18n.plural(i18n.m.home.benchBar.traysGrowing, liveTrays)}
        {/if}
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
        <span class="bench-stage-name">{i18n.m.home.benchBar.ready}</span>
      </span>
      <strong class="bench-stage-count">
        {shown(counts.readyTrayCount)}
      </strong>
      <span class="bench-stage-sub">
        {#if loading}
          {i18n.m.common.loading}
        {:else}
          {i18n.plural(
            i18n.m.home.benchBar.traysReadyToSell,
            counts.readyTrayCount,
          )}
        {/if}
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

  .bench-counted {
    margin: 0 0 0.5rem;
    font-size: 0.92rem;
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

  @container page (min-width: 56rem) {
    .lifecycle-bench-bar {
      order: -1;
      margin: 0 0 1.35rem;
    }
  }
</style>
