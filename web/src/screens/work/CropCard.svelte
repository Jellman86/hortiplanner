<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import ChevronUp from "@lucide/svelte/icons/chevron-up";
  import {
    batchPurposeBadge,
    containerKindLabel,
  } from "../../lib/batchPurpose";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { plantThumbUrl } from "../../lib/photo";
  import {
    insideName,
    stageTotals,
    totalsWords,
    trayAmount,
    type Crop,
    type CropTray,
  } from "../../lib/placeTotals";
  import type { Place } from "../../lib/places";
  import { stageLabel } from "../../lib/production";
  import { trayLayoutShort } from "../../lib/trayLayout";
  import { plantName } from "../../lib/work";
  import PlantThumb from "./PlantThumb.svelte";
  import StageTotals from "./StageTotals.svelte";

  // One crop growing in a place: how much of it there is, at what stage, and each tray it's in.
  let {
    crop,
    here,
    places,
    onOpenPlant,
    onOpenTray,
  }: {
    crop: Crop;
    here: Place;
    places: ReadonlyMap<string, Place>;
    onOpenPlant: (plantId: string) => void;
    onOpenTray: (label: string) => void;
  } = $props();

  const fewest = 5;
  const name = $derived(plantName(crop.commonName, crop.variety));
  // With everything at one stage, the head gives the number and each tray its stage, so a third line would only repeat them.
  const severalStages = $derived(stageTotals(crop.rows).length > 1);
  const more = $derived(crop.trays.length - fewest);
  let all = $state(false);
  const shown = $derived(all ? crop.trays : crop.trays.slice(0, fewest));

  /** What's under a tray's number: how it's laid out or what it is, where it stands inside this place, and whether it's shared. */
  function details(tray: CropTray): string {
    const [line] = tray.lines;
    const kind = line.containerKind ?? "Tray";
    return [
      trayLayoutShort(line.trays, line.cellsPerTray) ??
        (kind === "Tray" ? null : containerKindLabel(kind)),
      insideName(line.locationId, here, places),
      tray.shared ? i18n.m.work.cropCard.sharedWithOtherPlants : null,
    ]
      .filter((text) => text !== null)
      .join(" · ");
  }

  const purposes = (tray: CropTray) =>
    [
      ...new Set(tray.lines.map((line) => batchPurposeBadge(line.purpose))),
    ].filter((badge) => badge !== null);
</script>

<article class="crop-card" aria-label={name}>
  <button class="crop-head" onclick={() => onOpenPlant(crop.plantId)}>
    <PlantThumb url={crop.hasPhoto ? plantThumbUrl(crop.plantId) : null} />
    <span class="plant-names">
      <strong>{name}</strong>
      <span class="muted">{totalsWords(crop.rows)}</span>
    </span>
    <ChevronRight size={18} aria-hidden="true" />
  </button>

  <div class="crop-body">
    {#if severalStages}
      <StageTotals
        rows={crop.rows}
        label={i18n.t(i18n.m.work.cropCard.stageTotalsAria, { name })}
      />
    {/if}

    <ul class="crop-trays">
      {#each shown as tray (tray.id)}
        {@const about = details(tray)}
        <li>
          <button class="crop-tray" onclick={() => onOpenTray(tray.labelCode)}>
            <span class="crop-tray-names">
              <span class="crop-tray-main">
                <strong>{tray.labelCode}</strong>
                <span>{trayAmount(tray.lines)}</span>
                <span class="crop-tray-stage">
                  {stageLabel(tray.lines[0].stage)}
                </span>
              </span>
              {#if about}
                <span class="crop-tray-about">{about}</span>
              {/if}
              {#if purposes(tray).length > 0}
                <span class="crop-tray-badges">
                  {#each purposes(tray) as badge (badge)}
                    <span class="pill purpose-pill">{badge}</span>
                  {/each}
                </span>
              {/if}
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>
      {/each}
      {#if more > 0}
        <li>
          <button
            class="crop-more"
            aria-expanded={all}
            onclick={() => (all = !all)}
          >
            {#if all}
              <ChevronUp size={16} aria-hidden="true" />
              {i18n.m.work.cropCard.showFewer}
            {:else}
              <ChevronDown size={16} aria-hidden="true" />
              {i18n.t(i18n.m.work.cropCard.showMore, {
                count: formatNumber(more, i18n.locale),
              })}
            {/if}
          </button>
        </li>
      {/if}
    </ul>
  </div>
</article>
