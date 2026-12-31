<script lang="ts">
  import { isOn } from "../../lib/features.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Camera from "@lucide/svelte/icons/camera";
  import Box from "@lucide/svelte/icons/box";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import GitCommitVertical from "@lucide/svelte/icons/git-commit-vertical";
  import Sprout from "@lucide/svelte/icons/sprout";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
  import { tooltip } from "../../lib/tooltip.svelte";
  import type { Schemas } from "../../lib/types";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import type { BatchPrefill } from "../../lib/work";
  import type { Place } from "../../lib/places";
  import { sowByWords } from "../../lib/sowBy";
  import SeedPacketVisual from "./SeedPacketVisual.svelte";
  import {
    packetNames,
    seedGroups,
    seedThumb,
    type SeedGrouping,
  } from "../../lib/seedDisplay";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    formatNumber,
    isActiveSeedStock,
    needsCheckingEntries,
    seedStatusLabel,
    seedStockPrefill,
    type SeedStockItem,
  } from "../../lib/seedStock";

  let {
    items,
    locations,
    plants,
    by,
    cards,
    todayIso,
    selected = $bindable(),
    onStartBatch,
    onOpenLifecycle,
    onOpenPlant,
    onDetail,
    onPutAway,
  }: {
    items: SeedStockItem[];
    locations: Place[];
    plants: Schemas["PlantResponse"][];
    by: SeedGrouping;
    cards: boolean;
    todayIso: string;
    selected: string[];
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenLifecycle?: (ref: LifecycleRef) => void;
    onOpenPlant?: (id: string) => void;
    onDetail: (id: string, file?: File) => void;
    onPutAway: (item: SeedStockItem) => void;
  } = $props();
  const plantById = $derived(new Map(plants.map((p) => [p.id, p])));
  const placeById = $derived(new Map(locations.map((p) => [p.id, p])));
  const groups = $derived(seedGroups(items, by, placeById, plantById));
  let expanded = $state("");
  let picker = $state<HTMLInputElement>();
  let chosenId = "";
  function choosePhoto(id: string) {
    chosenId = id;
    picker?.click();
  }
  function chosen(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (file) onDetail(chosenId, file);
  }
</script>

<input
  type="file"
  class="visually-hidden"
  aria-hidden="true"
  tabindex="-1"
  accept="image/*"
  bind:this={picker}
  onchange={chosen}
/>
{#each groups as group (group.key)}
  <section
    class="seed-group"
    class:cards
    aria-label={group.label || i18n.m.production.seedStock.title}
  >
    {#if group.label}
      <div class="group-title">
        {#if by === "Box" && group.key}<Box size={18} aria-hidden="true" />{/if}
        <h2>{group.label}</h2>
        <span class="muted entries">
          {i18n.plural(
            i18n.m.production.seedStock.rows.groupEntriesCount,
            group.items.length,
          )}
        </span>
      </div>
    {/if}
    <ul class="stock-grid">
      {#each group.items as item (item.id)}
        {@const plant = plantById.get(item.plantId ?? "")}
        {@const names = packetNames(
          item,
          item.botanicalName ?? plant?.botanicalName,
        )}
        {@const active = isActiveSeedStock(item)}
        {@const thumb = seedThumb(item, plant?.hasPhoto)}
        {@const used = Number(item.usedAmount)}
        {@const total = Number(item.initialAmount)}
        {@const path =
          item.locationPath ??
          placeById.get(item.locationId ?? "")?.path ??
          item.locationName}
        <li class="stock-card" class:picked={selected.includes(item.id)}>
          <div class="portrait">
            <SeedPacketVisual
              title={names.title}
              {thumb}
              source={item.picture?.source ?? null}
              size={cards ? "card" : "row"}
              onclick={() => (thumb ? onDetail(item.id) : choosePhoto(item.id))}
            />
          </div>
          <div class="card-body">
            <div class="identity">
              <div class="name">
                {#if active}
                  <label class="pick">
                    <input
                      type="checkbox"
                      aria-label={i18n.t(
                        i18n.m.production.seedStock.rows.selectItem,
                        { title: names.title },
                      )}
                      value={item.id}
                      bind:group={selected}
                      disabled={selected.length >= 500 &&
                        !selected.includes(item.id)}
                    />
                  </label>
                {/if}
                <button
                  type="button"
                  class="title"
                  onclick={() => onDetail(item.id)}
                >
                  {names.title}
                </button>
              </div>
              {#if names.botanical}<em>{names.botanical}</em>{/if}
              {#if names.description}<p>{names.description}</p>{/if}
              <p>
                {[
                  item.supplierName,
                  item.seedsPerPacket
                    ? i18n.plural(
                        i18n.m.production.seedStock.rows.seedsPerPacket,
                        Number(item.seedsPerPacket),
                      )
                    : null,
                  item.sourceReference
                    ? i18n.t(i18n.m.production.seedStock.rows.lotPrefix, {
                        ref: item.sourceReference,
                      })
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {#if path && !(by === "Box" && group.key)}<p>{path}</p>{/if}
              {#if item.sowBy}<p>
                  {i18n.t(i18n.m.production.seedStock.rows.sowByPrefix, {
                    date: sowByWords(item.sowBy),
                  })}
                </p>{/if}
              <div class="pills">
                {#if !active}<span>{seedStatusLabel(item.status)}</span>{/if}
                {#if item.ownSavedSeed}<span class="good">
                    {i18n.m.production.seedStock.rows.ownSavedPill}
                  </span>{/if}
                {#if isOn("Passports") && item.hasValidPassport}<span
                    class="good"
                  >
                    {i18n.m.production.seedStock.rows.passportKeptPill}
                  </span>{/if}
                {#each needsCheckingEntries(item, todayIso) as reason (reason.code)}
                  {#if reason.code === "no-plant" && Number(item.batchCount) === 0}
                    <span class="calm-pill">
                      {i18n.m.production.seedStock.rows.notMatchedCalmPill}
                    </span>
                  {:else}<span class="warn">{reason.label}</span>{/if}
                {/each}
              </div>
            </div>
            <div class="balance">
              <strong>
                {formatSeedRemaining(
                  item.remainingAmount,
                  item.unit,
                  item.remainingUncertain,
                )}
              </strong>
              {#if used > 0 && total > 0 && !item.remainingUncertain}
                <div class="bar" aria-hidden="true">
                  <div
                    style:width={Math.max(
                      0,
                      Math.min(
                        100,
                        (100 * Number(item.remainingAmount)) / total,
                      ),
                    ) + "%"}
                  ></div>
                </div>
                <small>
                  {i18n.t(i18n.m.production.seedStock.rows.usedOfTotalSown, {
                    used: formatNumber(used),
                    total: formatSeedAmount(total, item.unit),
                  })}
                </small>
              {/if}
            </div>
            <div class="packet-actions">
              {#if active}
                <button
                  onclick={() => onStartBatch(seedStockPrefill(item))}
                  use:tooltip={helpCopy.seedStock.sowFromThis}
                >
                  <Sprout size={16} aria-hidden="true" />{i18n.m.production
                    .seedStock.rows.sowFromThis}
                </button>
              {/if}
              <button
                class="secondary"
                aria-expanded={expanded === item.id}
                onclick={() => (expanded = expanded === item.id ? "" : item.id)}
              >
                {i18n.m.common.more}
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </div>
            {#if expanded === item.id}
              <div class="more">
                {#if onOpenLifecycle}<button
                    class="secondary"
                    onclick={() =>
                      onOpenLifecycle({ kind: "seed-stock", id: item.id })}
                    use:tooltip={helpCopy.seedStock.openLifecycle}
                  >
                    <GitCommitVertical size={16} aria-hidden="true" />{i18n.m
                      .production.seedStock.rows.seeHistory}
                  </button>{/if}
                {#if item.plantId && onOpenPlant}<button
                    class="secondary"
                    onclick={() => onOpenPlant(item.plantId!)}
                    use:tooltip={helpCopy.seedStock.plantInfo}
                  >
                    <Flower2 size={16} aria-hidden="true" />{i18n.m.production
                      .seedStock.rows.plantInfo}
                  </button>{/if}
                <button
                  class="secondary"
                  onclick={() => onDetail(item.id)}
                  use:tooltip={helpCopy.seedStock.openDetails}
                >
                  {i18n.m.production.seedStock.rows.openDetails}<ArrowRight
                    size={16}
                    aria-hidden="true"
                  />
                </button>
                {#if active}<button
                    class="secondary"
                    onclick={() => onPutAway(item)}
                  >
                    <Box size={16} aria-hidden="true" />{i18n.m.production
                      .seedStock.rows.putInBox}
                  </button>{/if}
                <button class="secondary" onclick={() => choosePhoto(item.id)}>
                  <Camera size={16} aria-hidden="true" />{i18n.m.production
                    .seedStock.rows.addPhoto}
                </button>
              </div>
            {/if}
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/each}

<style>
  .seed-group {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .seed-group:not(.cards),
  .cards .stock-card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
  }
  .group-title {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.6rem 0.9rem;
    background: var(--surface-subtle);
    border-radius: var(--radius) var(--radius) 0 0;
    border-bottom: 1px solid var(--line);
  }
  .group-title > :global(svg) {
    flex: none;
  }
  .group-title h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 1.12rem;
  }
  .entries {
    flex: none;
    font-size: 0.85rem;
  }
  .stock-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .stock-card {
    display: grid;
    grid-template-columns: 4.75rem minmax(0, 1fr);
    gap: 0.7rem 0.9rem;
    align-items: center;
    padding: 0.85rem 0.95rem;
    min-width: 0;
  }
  .card-body {
    display: contents;
  }
  .stock-card + .stock-card {
    border-top: 1px solid var(--line);
  }
  .stock-card.picked {
    background: var(--accent-surface);
  }
  .portrait {
    min-width: 0;
    align-self: start;
  }
  .name {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    color: var(--text);
    font-size: 1rem;
  }
  /* The box keeps its size, and the space around it can be pressed as well: 44px across, without pushing the words
     apart. */
  .pick {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.5em;
    cursor: pointer;
  }
  .pick::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
  }
  .pick input {
    position: relative;
    width: 1.35rem;
    height: 1.35rem;
    padding: 0;
    min-height: 0;
    accent-color: var(--accent);
    margin: 0;
  }
  /* The packet's name opens its details. Its padding makes a line of words tall enough to press. */
  .title {
    flex: 0 1 auto;
    width: auto;
    min-width: 0;
    min-height: 0;
    margin-block: -10px;
    padding: 10px 0;
    border: 0;
    background: none;
    box-shadow: none;
    color: var(--text);
    font-weight: 700;
    line-height: 1.5;
    text-align: left;
    overflow-wrap: anywhere;
  }
  @media (hover: hover) {
    .title:hover:not(:disabled) {
      background: none;
      color: var(--primary);
      text-decoration: underline;
    }
  }
  .identity,
  .balance small {
    color: var(--muted);
    font-size: 0.87rem;
  }
  .identity {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.16rem;
    min-width: 0;
  }
  .pills {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
  }
  .pills:empty,
  .identity p:empty {
    display: none;
  }
  .pills span {
    background: var(--surface-subtle);
    border: 1px solid var(--line);
    border-radius: 1rem;
    font-size: 0.78rem;
    font-weight: 600;
    padding: 0.12rem 0.55rem;
    margin-top: 0.16rem;
  }
  .pills .good {
    color: var(--growing-tag-text);
    background: var(--growing-tag-bg);
    border-color: var(--growing-border);
  }
  .pills .warn {
    color: var(--problem);
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
  }
  .balance,
  .packet-actions,
  .more {
    grid-column: 1/-1;
    min-width: 0;
  }
  .balance {
    font-variant-numeric: tabular-nums;
  }
  .bar {
    height: 0.32rem;
    border-radius: 1rem;
    background: var(--track);
    margin: 0.32rem 0 0.12rem;
  }
  .bar div {
    height: 100%;
    border-radius: inherit;
    background: var(--primary);
  }
  .packet-actions,
  .more {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .packet-actions button,
  .more button {
    width: auto;
    flex: 1 1 auto;
    font-size: 0.86rem;
    padding: 0.42rem 0.6rem;
    min-height: 2.75rem;
  }
  .more {
    padding-top: 0.65rem;
    border-top: 1px solid var(--line);
  }
  .cards .stock-grid {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17.5rem), 1fr));
    gap: 0.9rem;
    margin-top: 0.65rem;
  }
  .cards .stock-card {
    display: flex;
    align-items: stretch;
    flex-direction: column;
    gap: 0;
    padding: 0;
    overflow: hidden;
  }
  .cards .stock-card + .stock-card {
    border-top: 1px solid var(--line);
  }
  .cards .portrait {
    width: 100%;
  }
  .cards .card-body {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    gap: 0.65rem;
    padding: 0.85rem 0.95rem 0.95rem;
    min-width: 0;
  }
  .cards .balance {
    margin-top: auto;
  }
  .cards .group-title {
    background: none;
    padding-inline: 0;
    border-bottom: 0;
  }
  @container page (min-width: 40rem) {
    .stock-card {
      grid-template-columns: 4.75rem minmax(0, 1fr) 8.5rem 9.25rem;
    }
    .packet-actions,
    .balance {
      grid-column: auto;
    }
    .packet-actions button {
      width: 100%;
      min-height: 2.5rem;
    }
    @media (pointer: coarse) {
      .packet-actions button {
        min-height: 44px;
      }
    }
    .cards .packet-actions button,
    .more button {
      width: auto;
    }
    .more {
      justify-content: flex-end;
    }
    .more button {
      flex: 0 1 auto;
    }
  }
</style>
