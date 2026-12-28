<script lang="ts">
  import Printer from "@lucide/svelte/icons/printer";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import { listWords } from "../../lib/familyTree";
  import { findTrays } from "../../lib/findTray";
  import { formatNumber, i18n } from "../../lib/i18n";
  import {
    columnsOf,
    rememberedSheet,
    rememberSheet,
    sheetsNeeded,
    type SheetLayout,
  } from "../../lib/labelSheets";
  import { rememberedContainers } from "../../lib/offline";
  import { lineAmount } from "../../lib/sowing";
  import type { Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";
  import FormFooter from "../FormFooter.svelte";
  import PageHeader from "../PageHeader.svelte";

  // Labels on A4 sticker sheets from an ordinary printer, for a nursery without a label printer, or to label a
  // whole bench at once.
  let {
    onBack,
    trayLabels = [],
  }: {
    onBack: () => void;
    /** Trays already chosen, as when coming from Production with several picked. */
    trayLabels?: string[];
  } = $props();

  type What = "trays" | "places" | "plants";
  type Choice = { id: string; title: string; detail: string };

  let what = $state<What>("trays");
  let query = $state("");
  let trays = $state<Schemas["ContainerResponse"][]>(rememberedContainers());
  let places = $state<Schemas["LocationResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let potSizeId = $state("");
  let layouts = $state<SheetLayout[]>([]);
  let sheetId = $state(rememberedSheet() ?? "21");
  // svelte-ignore state_referenced_locally
  let chosen = $state<Record<string, boolean>>(
    Object.fromEntries(trayLabels.map((label) => [label, true])),
  );
  let startAt = $state(1);
  let copies = $state(1);
  let outlines = $state(false);
  let busy = $state(false);
  let problem = $state("");
  // The labels went to a new tab to print.
  let sent = $state(false);
  let preview = $state<string | null>(null);

  onMount(async () => {
    try {
      const [layoutList, trayList, placeList, plantList, sizes] =
        await Promise.all([
          api.GET("/api/labels/sheet-layouts"),
          api.GET("/api/containers/active"),
          api.GET("/api/locations"),
          api.GET("/api/plants"),
          api.GET("/api/pot-sizes"),
        ]);
      const failed: string[] = [];
      const fi = i18n.m.work.labelSheets.failedItems;
      if (layoutList.response.ok && layoutList.data) {
        layouts = layoutList.data;
      } else {
        failed.push(fi.sheetSizes);
      }
      if (trayList.response.ok && trayList.data) {
        trays = trayList.data;
      } else {
        failed.push(fi.trays);
      }
      if (placeList.response.ok && placeList.data) {
        places = placeList.data.filter((place) => place.kind !== "Site");
      } else {
        failed.push(fi.places);
      }
      if (plantList.response.ok && plantList.data) {
        plants = plantList.data.filter((plant) => !plant.archived);
      } else {
        failed.push(fi.plants);
      }
      if (sizes.response.ok && sizes.data) {
        potSizes = sizes.data;
      } else {
        failed.push(fi.potSizes);
      }
      if (failed.length > 0) {
        const list = listWords(failed);
        problem = i18n.t(i18n.m.work.labelSheets.failedLoadSummary, {
          items: `${list[0].toUpperCase()}${list.slice(1)}`,
        });
      }

      if (!layouts.some((layout) => layout.id === sheetId)) {
        sheetId = layouts[0]?.id ?? "21";
      }
    } catch {
      problem = i18n.m.work.labelSheets.needsConnection;
    }
  });

  onDestroy(clearPdf);

  const sheet = $derived(layouts.find((layout) => layout.id === sheetId));
  const perSheet = $derived(Number(sheet?.perSheet ?? 21));

  /** What can be printed, filtered by what was typed. */
  const choices = $derived.by((): Choice[] => {
    const words = query.trim().toLowerCase();
    const matches = (text: string) =>
      !words || text.toLowerCase().includes(words);

    if (what === "trays") {
      const shown = words ? findTrays(trays, query) : trays;
      return shown.map((tray) => ({
        id: tray.labelCode,
        title: `${tray.labelCode} · ${tray.contents
          .map(
            (line) =>
              `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
          )
          .join(", ")}`,
        detail: tray.locationName ?? i18n.m.work.labelSheets.noPlaceRecorded,
      }));
    }

    if (what === "places") {
      return places
        .filter((place) => matches(`${place.path} ${place.labelCode}`))
        .map((place) => ({
          id: place.id,
          title: place.path,
          detail: place.labelCode,
        }));
    }

    return plants
      .filter((plant) =>
        matches(
          `${plant.commonName} ${plant.variety ?? ""} ${plant.botanicalName ?? ""}`,
        ),
      )
      .map((plant) => ({
        id: plant.id,
        title: plantName(plant.commonName, plant.variety),
        detail: plant.botanicalName ?? "",
      }));
  });

  const picked = $derived(
    Object.entries(chosen)
      .filter(([, on]) => on)
      .map(([id]) => id),
  );
  const labelCount = $derived(picked.length * copies);
  const pages = $derived(sheetsNeeded(labelCount, perSheet, startAt));
  const tooMany = $derived(labelCount > 300);

  const footerStatus = $derived(
    labelCount === 0
      ? i18n.m.work.labelSheets.chooseSomethingToPrint
      : i18n.t(i18n.m.work.labelSheets.sheetSummary, {
          labels: i18n.plural(i18n.m.work.labelSheets.labelCount, labelCount),
          sheets: i18n.plural(i18n.m.work.labelSheets.sheetCount, pages),
        }),
  );

  const footerProblem = $derived(
    tooMany
      ? i18n.t(i18n.m.work.labelSheets.tooManyLabels, {
          count: formatNumber(labelCount, i18n.locale),
        })
      : problem,
  );

  function switchTo(next: What) {
    what = next;
    chosen = {};
    query = "";
    clearPdf();
  }

  function clearPdf() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    sent = false;
    preview = null;
  }

  function chooseShown(on: boolean) {
    const next = { ...chosen };

    for (const choice of choices) {
      next[choice.id] = on;
    }

    chosen = next;
    clearPdf();
  }

  const kind = $derived(
    what === "trays"
      ? "ContainerLabel"
      : what === "places"
        ? "PlaceLabel"
        : "PlantLabel",
  );
  const request = $derived({
    kind,
    targets: picked,
    sheet: sheetId,
    startAt,
    copies,
    outlines,
    potSizeId: what === "plants" && potSizeId ? potSizeId : null,
  });

  // A picture of the first sheet, to check before printing.
  async function showFirstSheet() {
    busy = true;
    problem = "";
    clearPdf();
    rememberSheet(sheetId);

    try {
      const response = await fetch("/api/labels/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request, picture: true }),
      });

      if (response.ok) {
        preview = URL.createObjectURL(await response.blob());
      } else {
        problem = sheetProblem(response.status);
      }
    } catch {
      problem = i18n.m.work.labelSheets.needsConnection;
    } finally {
      busy = false;
    }
  }

  // The PDF to print, sent as an ordinary form into a new tab: a fetched PDF opened as a blob comes up blank
  // from an iPhone's home-screen app.
  function makeLabels() {
    rememberSheet(sheetId);
    const form = document.createElement("form");
    form.method = "post";
    form.action = "/api/labels/sheets/print";
    form.target = "_blank";
    const field = document.createElement("input");
    field.type = "hidden";
    field.name = "request";
    field.value = JSON.stringify(request);
    form.append(field);
    document.body.append(form);
    form.submit();
    form.remove();
    sent = true;
  }

  const sheetProblem = (status: number) =>
    status === 401
      ? i18n.m.work.labelSheets.signedOut
      : status === 404
        ? i18n.m.work.labelSheets.missingTarget
        : i18n.m.work.labelSheets.makeFailed;
</script>

<main class="page-wide label-sheets">
  <PageHeader
    title={i18n.m.work.labelSheets.title}
    helpTopic={i18n.m.work.labelSheets.helpTopic}
    helpText={i18n.m.work.labelSheets.helpText}
  />

  {#if sent}
    <p class="card done" role="status">
      <Printer size={18} aria-hidden="true" />
      {i18n.m.work.labelSheets.sentBanner}
    </p>
  {/if}

  <div class="label-sheets-layout">
    <section class="stack label-sheets-pick">
      <div class="segmented">
        <button
          aria-pressed={what === "trays"}
          onclick={() => switchTo("trays")}
        >
          {i18n.m.work.labelSheets.tabs.trays}
        </button>
        <button
          aria-pressed={what === "places"}
          onclick={() => switchTo("places")}
        >
          {i18n.m.work.labelSheets.tabs.places}
        </button>
        <button
          aria-pressed={what === "plants"}
          onclick={() => switchTo("plants")}
        >
          {i18n.m.work.labelSheets.tabs.plants}
        </button>
      </div>

      <label>
        {i18n.m.work.labelSheets.findLabel}
        <input
          type="search"
          bind:value={query}
          autocomplete="off"
          placeholder={what === "trays"
            ? i18n.m.work.labelSheets.findTraysPlaceholder
            : i18n.m.work.labelSheets.findNamePlaceholder}
        />
      </label>
      <div class="row">
        <button class="secondary" onclick={() => chooseShown(true)}>
          {i18n.t(i18n.m.work.labelSheets.chooseAllShown, {
            count: formatNumber(choices.length, i18n.locale),
          })}
        </button>
        <button class="secondary" onclick={() => chooseShown(false)}>
          {i18n.m.common.clear}
        </button>
      </div>

      <ul
        class="sheet-choices"
        aria-label={i18n.m.work.labelSheets.whatToPrintAria}
      >
        {#each choices as choice (choice.id)}
          <li>
            <label class="tick">
              <input
                type="checkbox"
                checked={!!chosen[choice.id]}
                onchange={(event) => {
                  chosen = {
                    ...chosen,
                    [choice.id]: event.currentTarget.checked,
                  };
                  clearPdf();
                }}
              />
              <span class="plant-names">
                <strong>{choice.title}</strong>
                {#if choice.detail}<em>{choice.detail}</em>{/if}
              </span>
            </label>
          </li>
        {:else}
          <p class="muted">{i18n.m.work.labelSheets.nothingToShow}</p>
        {/each}
      </ul>
    </section>

    <aside class="stack label-sheets-options">
      <div class="form-card stack">
        <label>
          {i18n.m.work.labelSheets.stickerSheetLabel}
          <select
            bind:value={sheetId}
            onchange={() => {
              startAt = 1;
              clearPdf();
            }}
          >
            {#each layouts as layout (layout.id)}
              <option value={layout.id}>{layout.name}</option>
            {/each}
          </select>
        </label>

        {#if what === "plants" && potSizes.length > 0}
          <label>
            {i18n.m.work.labelSheets.priceForLabel}
            <select bind:value={potSizeId} onchange={clearPdf}>
              <option value="">{i18n.m.work.labelSheets.noPrice}</option>
              {#each potSizes as size (size.id)}
                <option value={size.id}>{size.name}</option>
              {/each}
            </select>
          </label>
        {/if}

        {#if sheet}
          <label class="sheet-start">
            {i18n.m.work.labelSheets.startAtStickerLabel}
            <input
              type="number"
              inputmode="numeric"
              min="1"
              max={perSheet}
              value={startAt}
              onchange={(event) => {
                startAt = Math.min(
                  Math.max(
                    Math.round(Number(event.currentTarget.value)) || 1,
                    1,
                  ),
                  perSheet,
                );
                event.currentTarget.value = String(startAt);
                clearPdf();
              }}
            />
          </label>
          <p class="muted">{i18n.m.work.labelSheets.tapFirstFreeHint}</p>
          <div
            class="sheet-picture"
            style:--columns={columnsOf(sheet)}
            role="group"
            aria-label={i18n.m.work.labelSheets.stickersGridAria}
          >
            {#each Array.from({ length: perSheet }, (_, index) => index + 1) as number (number)}
              <button
                class:used={number < startAt}
                aria-pressed={number === startAt}
                aria-label={i18n.t(i18n.m.work.labelSheets.startAtStickerAria, {
                  number: formatNumber(number, i18n.locale),
                })}
                onclick={() => {
                  startAt = number;
                  clearPdf();
                }}
              ></button>
            {/each}
          </div>
        {/if}

        <label>
          {i18n.m.work.labelSheets.copiesOfEachLabel}
          <input
            type="number"
            min="1"
            max="10"
            inputmode="numeric"
            bind:value={copies}
            onchange={clearPdf}
          />
        </label>
        <label class="tick">
          <input type="checkbox" bind:checked={outlines} onchange={clearPdf} />
          {i18n.m.work.labelSheets.plainPaperOutlines}
        </label>
      </div>

      {#if preview}
        <img
          class="sheet-preview"
          src={preview}
          alt={i18n.m.work.labelSheets.previewAlt}
        />
      {/if}
    </aside>
  </div>

  <FormFooter
    primaryLabel={labelCount > 0 || busy
      ? i18n.m.work.labelSheets.makeLabels
      : ""}
    primaryDisabled={busy || labelCount === 0 || tooMany}
    onPrimary={makeLabels}
    secondaryLabel={labelCount > 0 || busy
      ? busy
        ? i18n.m.work.labelSheets.drawingSheet
        : i18n.m.work.labelSheets.showFirstSheet
      : ""}
    secondaryDisabled={busy || labelCount === 0 || tooMany}
    onSecondary={showFirstSheet}
    cancelLabel={i18n.m.common.cancel}
    onCancel={onBack}
    status={footerStatus}
    problem={footerProblem}
  />

  <button class="back" onclick={onBack}>{i18n.m.common.back}</button>
</main>

<style>
  .label-sheets :global(:is(input, select, button)) {
    scroll-margin-block-end: 9rem;
  }

  .label-sheets-layout {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    min-width: 0;
  }

  .label-sheets-pick,
  .label-sheets-options {
    min-width: 0;
  }

  @container page (min-width: 52rem) {
    .label-sheets-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(20rem, 26rem);
      gap: 1.75rem;
      align-items: start;
    }

    .label-sheets-pick :global(.sheet-choices) {
      max-height: 36rem;
    }
  }
</style>
