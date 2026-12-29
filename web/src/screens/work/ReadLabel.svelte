<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import Check from "@lucide/svelte/icons/check";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import X from "@lucide/svelte/icons/x";
  import { onDestroy } from "svelte";
  import { api } from "../../api/client";
  import { askRefusals, assistant, dollars } from "../../lib/assistant.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import { toDataUrl } from "../../lib/packetPhoto";
  import { shrinkPhoto } from "../../lib/photo";
  import { sowByWords } from "../../lib/sowBy";
  import type { Schemas } from "../../lib/types";
  import { money } from "../../lib/work";

  type LabelRead = Schemas["LabelRead"];

  // Reads a photo of a seed packet with Ask Hortiplanner, shows what it read beside the photo, and hands it over only
  // when the person says so. Nothing is filled in or saved until then.
  let {
    onUse,
    stock = false,
  }: {
    stock?: boolean;
    /** The details to fill in, the photo, and whether to keep the photo with the batch. */
    onUse: (read: LabelRead, photo: Blob, keep: boolean) => void;
  } = $props();

  let photo = $state<{ blob: Blob; url: string } | null>(null);
  let reading = $state(false);
  let read = $state<LabelRead | null>(null);
  let problem = $state("");
  let keep = $state(true);
  let online = $state(typeof navigator === "undefined" || navigator.onLine);
  let inFlight: AbortController | undefined;
  let input = $state<HTMLInputElement>();
  // Said to screen readers as the reading starts and ends: kept in the page, so a change is announced.
  let said = $state("");

  const shown = $derived(assistant.canAsk && assistant.readsImages);

  const rows = $derived.by(() => {
    if (!read) {
      return [];
    }

    const m = i18n.m.work.readLabel;
    const plant = [read.commonName, read.botanicalName]
      .filter(Boolean)
      .join(", ");
    return [
      { field: "commonName", name: m.fields.plant, value: plant },
      { field: "variety", name: m.fields.variety, value: read.variety },
      {
        field: "supplierName",
        name: m.fields.supplier,
        value: read.supplierName,
      },
      {
        field: "supplierPassportNumber",
        name: m.fields.supplierPassportNumber,
        value: read.supplierPassportNumber,
      },
      {
        field: "lotOrReference",
        name: m.fields.lotOrReference,
        value: read.lotOrReference,
      },
      {
        field: "sowBy",
        name: m.fields.sowBy,
        value: read.sowBy ? sowByWords(read.sowBy) : null,
      },
      {
        field: "contentsAsPrinted",
        name: m.fields.contentsAsPrinted,
        value: read.contentsAsPrinted,
      },
      {
        field: "seedCount",
        name: m.fields.seedCount,
        value: read.seedCount ? String(read.seedCount) : null,
      },
      // Only while costs are kept, since it goes into the batch's cost.
      ...(isOn("Costs")
        ? [
            {
              field: "price",
              name: m.fields.price,
              // What goes in as the cost, so the row and the box agree.
              value: read.price
                ? money(Number(read.price))
                : read.priceAsPrinted,
              note:
                !read.price && read.priceAsPrinted
                  ? m.priceNotPoundsNote
                  : undefined,
            },
          ]
        : []),
    ].map((row) => ({
      ...row,
      unsure:
        read!.unsure.includes(row.field) ||
        (row.field === "commonName" && read!.unsure.includes("botanicalName")),
    }));
  });

  const cost = $derived(Number(read?.cost ?? 0));

  function clear() {
    inFlight?.abort();
    reading = false;
    read = null;
    problem = "";

    if (photo) {
      URL.revokeObjectURL(photo.url);
      photo = null;
    }
  }

  onDestroy(clear);

  async function chosen(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    (event.currentTarget as HTMLInputElement).value = "";

    if (!file) {
      return;
    }

    clear();
    const blob = await shrinkPhoto(file, 1600);
    photo = { blob, url: URL.createObjectURL(blob) };

    // A photo that couldn't be made smaller is the original, which may say where it was taken: it isn't sent.
    if (blob === file) {
      problem = i18n.m.work.readLabel.pictureUnusable;
      return;
    }

    reading = true;
    said = i18n.m.work.readLabel.readingStatus;
    const asking = new AbortController();
    inFlight = asking;

    try {
      const { data, error, response } = await api.POST(
        "/api/assistant/read-label",
        {
          body: { kind: "SeedPacket", image: await toDataUrl(blob) },
          signal: asking.signal,
        },
      );

      if (data) {
        read = data;
        said = data.readable ? i18n.m.work.readLabel.readCompleteStatus : "";
        assistant.spentThisMonth = Number(data.spentThisMonth ?? 0);
        assistant.spentInAll = Number(data.spentInAll ?? 0);
        problem = data.readable
          ? ""
          : data.what === "other"
            ? i18n.m.work.readLabel.notAPacket
            : i18n.m.work.readLabel.tooHardToRead;
      } else {
        const reason = (error as { problem?: string } | undefined)?.problem;
        problem =
          response.status === 400
            ? i18n.m.work.readLabel.pictureUnusable
            : reason === "TooMany"
              ? i18n.m.work.readLabel.tooManyThisHour
              : ((reason && reason !== "Unavailable"
                  ? askRefusals[reason]
                  : undefined) ?? i18n.m.work.readLabel.readFailed);
      }
    } catch {
      // Stopped by the person: stop() has said so.
      if (!asking.signal.aborted) {
        problem = i18n.m.work.readLabel.readFailed;
      }
    } finally {
      reading = false;
    }
  }

  function stop() {
    inFlight?.abort();
    reading = false;
    said = "";
    problem = i18n.m.work.readLabel.stopped;
  }

  function use() {
    if (read && photo) {
      onUse(read, photo.blob, keep && (stock || isOn("BatchPhotos")));
      read = null;
      problem = "";
      URL.revokeObjectURL(photo.url);
      photo = null;
    }
  }
</script>

<svelte:window
  ononline={() => (online = true)}
  onoffline={() => (online = false)}
/>

{#if shown}
  <section
    class="stack read-label"
    aria-label={i18n.m.work.readLabel.sectionAria}
  >
    <!-- One picker for every "take a photo" button: iOS offers the camera or the library. -->
    <input
      bind:this={input}
      class="visually-hidden"
      type="file"
      accept="image/*"
      tabindex="-1"
      aria-hidden="true"
      onchange={chosen}
    />
    <p class="visually-hidden" role="status">{said}</p>
    {#if !photo}
      <button
        type="button"
        class="secondary"
        disabled={!online}
        onclick={() => input?.click()}
      >
        <ScanText size={18} aria-hidden="true" />
        {i18n.m.work.readLabel.button}
      </button>
      <p class="muted">
        {online
          ? i18n.m.work.readLabel.onlineHint
          : i18n.m.work.readLabel.offlineHint}
      </p>
    {:else}
      <div class="card read-label-card">
        <img
          class="read-label-photo"
          src={photo.url}
          alt={i18n.m.work.readLabel.photoAlt}
        />
        <div class="stack tight">
          {#if reading}
            <p>{i18n.m.work.readLabel.readingBody}</p>
            <button type="button" class="secondary" onclick={stop}>
              <X size={18} aria-hidden="true" />
              {i18n.m.work.readLabel.stopReading}
            </button>
          {:else if read?.readable}
            <h2>{i18n.m.work.readLabel.heading}</h2>
            <p class="muted">
              {stock
                ? i18n.m.work.readLabel.checkStockHint
                : i18n.m.work.readLabel.checkBatchHint}
            </p>
            <dl class="facts read-label-facts">
              {#each rows as row (row.field)}
                <dt>{row.name}</dt>
                <dd>
                  {#if row.value}
                    <span>{row.value}</span>
                    {#if "note" in row && row.note}
                      <span class="read-label-unsure">{row.note}</span>
                    {/if}
                    {#if row.unsure}
                      <span class="read-label-unsure">
                        {i18n.m.work.readLabel.unsureNote}
                      </span>
                    {/if}
                  {:else}
                    <span class="muted">{i18n.m.work.readLabel.notFound}</span>
                  {/if}
                </dd>
              {/each}
            </dl>
            {#if stock || isOn("BatchPhotos")}
              <label class="tick">
                <input type="checkbox" bind:checked={keep} />
                {stock
                  ? i18n.m.work.readLabel.keepWithStock
                  : i18n.m.work.readLabel.keepWithBatch}
              </label>
            {/if}
            {#if cost > 0}
              <p class="muted credit">
                {cost < 0.01
                  ? i18n.m.work.readLabel.costUnderCent
                  : i18n.t(i18n.m.work.readLabel.costAbout, {
                      amount: dollars(cost),
                    })}
              </p>
            {/if}
            <button type="button" onclick={use}>
              <Check size={18} aria-hidden="true" />
              {i18n.m.work.readLabel.useDetails}
            </button>
          {/if}
          {#if problem}
            <p class="problem" role="alert">{problem}</p>
          {/if}
          {#if !reading}
            <button
              type="button"
              class="secondary"
              onclick={() => input?.click()}
            >
              <Camera size={18} aria-hidden="true" />
              {i18n.m.work.readLabel.takeAnother}
            </button>
            <button type="button" class="secondary" onclick={clear}>
              <X size={18} aria-hidden="true" />
              {i18n.m.work.readLabel.carryOnWithout}
            </button>
          {/if}
        </div>
      </div>
    {/if}
  </section>
{/if}
