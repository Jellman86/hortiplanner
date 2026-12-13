<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { cellText, sortRows, type Column } from "../lib/table";
  import { tooltip } from "../lib/tooltip.svelte";
  import PlantThumb from "./work/PlantThumb.svelte";

  // A table for wide screens, sorted by tapping a column's heading.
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
  } = $props();

  let sortBy = $state<number | null>(null);
  let ascending = $state(true);

  const sorted = $derived(
    sortRows(rows, sortBy === null ? null : columns[sortBy], ascending),
  );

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

<div class="table-wrap" class:fit>
  <table class="data-table">
    <caption class="visually-hidden">{caption}</caption>
    <thead>
      <tr>
        {#if chosen}<th scope="col">Chosen</th>{/if}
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
            <span class="visually-hidden">Actions</span>
          </th>{/if}
      </tr>
    </thead>
    <tbody>
      {#each sorted as row (key(row))}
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
                aria-label="Choose {cellText(columns[0], row)}"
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
          {#if actions}<td class="row-actions">{@render actions(row)}</td>{/if}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
