<script lang="ts">
  import Search from "@lucide/svelte/icons/search";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import type { Snippet } from "svelte";
  import { formatNumber, i18n } from "../lib/i18n";

  // One search, filter and sort toolbar across lists:
  // Search (with icon) -> Filters (folded into "Filters (N)" on a phone, inline on a desk) -> Sort.
  let {
    query = $bindable(""),
    searchLabel,
    searchPlaceholder,
    showSearch = true,
    activeFilterCount = 0,
    filtersOpen = $bindable(false),
    sortValue = $bindable(""),
    sortOptions = [],
    sortLabel,
    showSortOnDesktop = false,
    filters,
    after,
    controlsId = "list-filters-panel",
  }: {
    query?: string;
    searchLabel?: string;
    searchPlaceholder?: string;
    showSearch?: boolean;
    activeFilterCount?: number;
    filtersOpen?: boolean;
    sortValue?: string;
    sortOptions?: { value: string; label: string }[];
    sortLabel?: string;
    showSortOnDesktop?: boolean;
    filters?: Snippet;
    after?: Snippet;
    controlsId?: string;
  } = $props();

  const resolvedSearchLabel = $derived(searchLabel ?? i18n.m.common.find);
  const resolvedSearchPlaceholder = $derived(
    searchPlaceholder ?? i18n.m.common.findPlaceholder,
  );
  const resolvedSortLabel = $derived(sortLabel ?? i18n.m.common.sortBy);
</script>

<div class="list-toolbar no-print">
  <div class="list-toolbar-main">
    {#if showSearch}
      <div class="list-search-box">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          aria-label={resolvedSearchLabel}
          placeholder={resolvedSearchPlaceholder}
          autocomplete="off"
          bind:value={query}
        />
      </div>
    {/if}

    {#if filters}
      <button
        type="button"
        class="secondary list-filters-toggle"
        aria-expanded={filtersOpen}
        aria-controls={controlsId}
        onclick={() => (filtersOpen = !filtersOpen)}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        {activeFilterCount > 0
          ? i18n.t(i18n.m.common.filtersCount, {
              count: formatNumber(activeFilterCount, i18n.locale),
            })
          : i18n.m.common.filters}
      </button>
    {/if}

    {#if !filters && sortOptions.length > 0}
      <label class="list-sort" class:narrow-only={!showSortOnDesktop}>
        <span class="visually-hidden">{resolvedSortLabel}</span>
        <select aria-label={resolvedSortLabel} bind:value={sortValue}>
          {#each sortOptions as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      </label>
    {/if}

    {#if after}
      <div class="list-toolbar-after">
        {@render after()}
      </div>
    {/if}
  </div>

  {#if filters}
    <div id={controlsId} class="list-toolbar-filters" class:open={filtersOpen}>
      {@render filters()}
      {#if sortOptions.length > 0}
        <label class="list-sort" class:narrow-only={!showSortOnDesktop}>
          <span class="list-sort-label">{resolvedSortLabel}</span>
          <select aria-label={resolvedSortLabel} bind:value={sortValue}>
            {#each sortOptions as option (option.value)}
              <option value={option.value}>{option.label}</option>
            {/each}
          </select>
        </label>
      {/if}
    </div>
  {/if}
</div>

<style>
  .list-toolbar {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 0;
  }

  .list-toolbar-main {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  .list-search-box {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1 1 min(13rem, 100%);
    min-width: 0;
    max-width: 28rem;
  }

  .list-search-box :global(svg) {
    position: absolute;
    left: 0.75rem;
    color: var(--muted);
    pointer-events: none;
  }

  .list-search-box input {
    padding-left: 2.35rem;
    min-height: 2.75rem;
  }

  .list-filters-toggle {
    flex: 0 0 auto;
    min-height: 2.75rem;
    padding: 0.35rem 0.8rem;
  }

  .list-sort {
    flex: 0 1 auto;
    min-width: 0;
    margin: 0;
  }

  .list-sort-label {
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--muted);
  }

  .list-sort select {
    width: auto;
    max-width: 100%;
    min-height: 2.75rem;
  }

  .list-toolbar-after {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-inline-start: auto;
  }

  .list-toolbar-filters {
    display: none;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 0;
  }

  .list-toolbar-filters.open {
    display: flex;
  }

  @media (min-width: 900px) {
    .list-toolbar {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.55rem 0.75rem;
    }

    .list-toolbar-main {
      display: contents;
    }

    .list-search-box {
      flex: 1 1 15rem;
      max-width: 24rem;
    }

    .list-filters-toggle {
      display: none;
    }

    .list-toolbar-filters {
      display: contents;
    }

    .list-sort-label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .list-search-box input,
    .list-sort select {
      min-height: var(--target);
    }
  }
</style>
