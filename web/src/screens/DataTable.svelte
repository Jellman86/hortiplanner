<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { i18n } from "../lib/i18n";
  import { cellText, sortRows, type Column } from "../lib/table";
  import { tooltip } from "../lib/tooltip.svelte";
  import PlantThumb from "./work/PlantThumb.svelte";

  // A table for wide screens, sorted by tapping a column's heading.
  // Shows a quiet faded edge whenever columns continue past the visible scroll area.
  let {
    rows,
    columns,
    key,
    caption,
    onSelect,
    actions,
    chosen,
    choosingDisabled = false,
    fit = false,
    limit,
  }: {
    rows: T[];
    columns: Column<T>[];
    key: (row: T) => string;
    caption: string;
    onSelect?: (row: T) => void;
    actions?: Snippet<[T]>;
    /** While choosing several: whether a row is chosen. A row's tick box, or anywhere on the row, then chooses it. */
    chosen?: (row: T) => boolean;
    choosingDisabled?: boolean;
    /** A table of a few columns: as wide as its contents, rather than spread across the page. */
    fit?: boolean;
    /** Optional cap on rendered rows after sorting, so long lists stay responsive while still sorting every row. */
    limit?: number;
  } = $props();

  let sortBy = $state<number | null>(null);
  let ascending = $state(true);
  let wrap = $state<HTMLDivElement | null>(null);
  let canScrollLeft = $state(false);
  let canScrollRight = $state(false);

  const sorted = $derived(
    sortRows(rows, sortBy === null ? null : columns[sortBy], ascending),
  );
  const visible = $derived(
    limit != null && limit >= 0 ? sorted.slice(0, limit) : sorted,
  );

  function syncScroll() {
    if (!wrap) return;
    const max = wrap.scrollWidth - wrap.clientWidth;
    canScrollLeft = wrap.scrollLeft > 2;
    canScrollRight = max > 2 && wrap.scrollLeft < max - 2;
  }

  $effect(() => {
    void visible.length;
    void columns.length;
    if (!wrap) return;
    syncScroll();
    const frame = requestAnimationFrame(syncScroll);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncScroll);
      ro.observe(wrap);
      const table = wrap.firstElementChild;
      if (table) ro.observe(table);
    }
    return () => {
      cancelAnimationFrame(frame);
      ro?.disconnect();
    };
  });

  function sortOn(index: number) {
    ascending = sortBy === index ? !ascending : !columns[index].numeric;
    sortBy = index;
  }

  const sortState = (index: number) =>
    sortBy !== index ? "none" : ascending ? "ascending" : "descending";

  function rowClick(event: MouseEvent, row: T) {
    if (!onSelect || choosingDisabled) {
      return;
    }

    if (
      !chosen &&
      (event.target as HTMLElement | null)?.closest(
        "button, a, input, select, label",
      )
    ) {
      return;
    }

    onSelect(row);
  }
</script>

<div
  class="table-scroll-shell"
  class:fit
  class:can-scroll-left={canScrollLeft}
  class:can-scroll-right={canScrollRight}
>
  <div class="table-wrap" class:fit bind:this={wrap} onscroll={syncScroll}>
    <table class="data-table">
      <caption class="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          {#if chosen}<th scope="col">{i18n.m.nav.dataTable.chosen}</th>{/if}
          {#each columns as column, index (column.label)}
            <th
              scope="col"
              aria-sort={sortState(index)}
              class:numeric={column.numeric}
            >
              <button
                class="sort-button"
                use:tooltip={column.tooltip}
                onclick={() => sortOn(index)}
              >
                {column.label}{#if column.hint}<span class="visually-hidden">
                    , {column.hint}
                  </span>{/if}
                <span
                  class="sort-mark"
                  class:idle={sortBy !== index}
                  aria-hidden="true"
                >
                  {sortBy === index ? (ascending ? "▲" : "▼") : "⇅"}
                </span>
              </button>
            </th>
          {/each}
          {#if actions}<th scope="col">
              <span class="visually-hidden">
                {i18n.m.nav.dataTable.actions}
              </span>
            </th>{/if}
        </tr>
      </thead>
      <tbody>
        {#each visible as row (key(row))}
          <tr
            class:chosen={!!chosen?.(row)}
            class:choosing={!!chosen}
            class:selectable={!!onSelect && !chosen}
            onclick={onSelect ? (event) => rowClick(event, row) : undefined}
          >
            {#if chosen}
              <td class="choose-cell">
                <input
                  type="checkbox"
                  checked={chosen(row)}
                  disabled={choosingDisabled}
                  aria-label={i18n.t(i18n.m.nav.dataTable.chooseRow, {
                    label: cellText(columns[0], row),
                  })}
                  onclick={(event) => event.stopPropagation()}
                  onchange={() => onSelect?.(row)}
                />
              </td>
            {/if}
            {#each columns as column, index (column.label)}
              <td class:numeric={column.numeric} class:nowrap={column.nowrap}>
                {#if column.cell}
                  {@render column.cell(row)}
                {:else if index === 0 && onSelect && !chosen}
                  <button class="link-button" onclick={() => onSelect(row)}>
                    {cellText(column, row)}
                  </button>
                {:else if column.thumb}
                  <span class="table-plant">
                    <PlantThumb url={column.thumb(row)} />
                    <span>{cellText(column, row)}</span>
                  </span>
                {:else if column.pill}
                  {#if cellText(column, row)}
                    <span class="pill">{cellText(column, row)}</span>
                  {/if}
                {:else if column.strong}
                  <strong>{cellText(column, row)}</strong>
                {:else}
                  {cellText(column, row)}
                {/if}
              </td>
            {/each}
            {#if actions}<td class="row-actions">
                {@render actions(row)}
              </td>{/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
