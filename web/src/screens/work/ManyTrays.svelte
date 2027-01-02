<script lang="ts">
  import FileText from "@lucide/svelte/icons/file-text";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { manyTraysResult } from "../../lib/manyTrays";
  import {
    mergeTreatmentChoices,
    rememberContainers,
    rememberPlaces,
    rememberTreatmentChoices,
    rememberTreatmentUsed,
    rememberedContainers,
    rememberedPlaces,
    rememberedProduction,
    rememberedTreatmentChoices,
  } from "../../lib/offline";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import { useScreenWork } from "../../lib/screenWork";
  import type { Schemas } from "../../lib/types";
  import {
    isRecorded,
    lossReasons,
    work,
    workPlaces,
    type Outcome,
    type WorkRequest,
  } from "../../lib/work";

  // One piece of work for several trays at once. Each tray is recorded on its own, so each waits on the device
  // without a signal, and one refused doesn't stop the rest.
  let {
    trays,
    startWith,
    suggestedAreas = [],
    busy = $bindable(false),
    onDone,
    onLabels,
    onClear,
    onKeepOnly,
  }: {
    startWith?: "treat";
    /** Place names for the chosen trays/benches, offered under Area treated alongside earlier areas. */
    suggestedAreas?: string[];
    /** `sown` is true only when every row for the tray is still at the Sown stage. `forSale` is false if any batch is not for sale. */
    trays: {
      id: string;
      labelCode: string;
      sown: boolean;
      forSale?: boolean;
      batchIds?: string[];
    }[];
    /** True while work is being recorded, so the list can't change the choice underneath it. */
    busy?: boolean;
    onDone: (
      message: string,
      recorded?: { eventId: string; containerId: string; labelCode: string }[],
    ) => void;
    onLabels: (labelCodes: string[]) => void;
    onClear: () => void;
    /** After some couldn't be done: keep just these trays chosen. */
    onKeepOnly: (ids: string[]) => void;
  } = $props();

  type Doing =
    "germinated" | "ready" | "move" | "treat" | "note" | "lost" | null;

  // Always start collapsed as one line until the person taps Next or Actions, so the list stays visible on phones.
  let doing = $state<Doing>(null);
  let expanded = $state(false);
  let places = $state<{ id: string; label: string }[]>([]);
  let placesFromDevice = $state(false);
  let placeId = $state("");
  let product = $state("");
  let mappNumber = $state("");
  let dose = $state("");
  let area = $state("");
  let treatmentChoices = $state<Schemas["TreatmentChoices"]>(
    rememberedTreatmentChoices(),
  );
  let noteText = $state("");
  let lossReason = $state<Schemas["LossReason"]>(lossReasons[0].reason);
  let lossNote = $state("");
  let confirmingLoss = $state(false);
  let problem = $state("");
  const screenWork = useScreenWork();
  let panel = $state<HTMLElement>();
  /** Where the list was before a form took over the page, so Cancel goes back to the trays being looked at. */
  let listAt: number | null = null;

  const filling = $derived(
    doing === "move" ||
      doing === "treat" ||
      doing === "note" ||
      doing === "lost",
  );

  const selectionKey = $derived(trays.map((tray) => tray.id).join(","));

  $effect(() => {
    void selectionKey;
    confirmingLoss = false;
  });

  onMount(async () => {
    const [locationsRes, choicesRes] = await Promise.all([
      api.GET("/api/locations").catch(() => null),
      withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/treatments/choices", { signal }),
      ).catch(() => null),
    ]);
    if (locationsRes?.response.ok && locationsRes.data) {
      rememberPlaces(locationsRes.data);
      places = workPlaces(locationsRes.data);
      placesFromDevice = false;
    } else {
      places = workPlaces(rememberedPlaces());
      placesFromDevice = true;
    }
    if (choicesRes?.response.ok && choicesRes.data) {
      treatmentChoices = rememberTreatmentChoices(
        mergeTreatmentChoices(choicesRes.data, rememberedTreatmentChoices()),
      );
    }
    placeId = places[0]?.id ?? "";
  });

  /** On a phone a form stands at the end of the page rather than pinned over it, so the page goes to it. */
  async function start(next: Exclude<Doing, null>) {
    doing = next;
    expanded = true;
    confirmingLoss = false;
    problem = "";
    listAt = null;
    await tick();
    if (!filling || !panel || getComputedStyle(panel).position === "sticky") {
      return;
    }
    listAt = window.scrollY;
    panel.scrollIntoView?.({ block: "start" });
  }

  async function cancelDoing() {
    doing = null;
    confirmingLoss = false;
    problem = "";
    if (listAt === null) return;
    const top = listAt;
    listAt = null;
    await tick();
    window.scrollTo(0, top);
  }

  async function forEachTray(
    make: (id: string) => WorkRequest,
    describeTray: (labelCode: string) => string,
    done: (trays: string, count: number) => string,
    afterDone?: () => void,
  ) {
    if (busy) return;
    busy = true;
    problem = "";
    // The choice is fixed when the work starts, so trays tapped meanwhile aren't half included.
    const chosen = trays.map(({ id, labelCode }) => ({ id, labelCode }));
    const results: { id: string; labelCode: string; outcome: Outcome }[] = [];
    const record = screenWork.forCurrentPerson();

    for (const tray of chosen) {
      results.push({
        ...tray,
        outcome: await record(make(tray.id), describeTray(tray.labelCode)),
      });
    }

    busy = false;
    if (!screenWork.isOpen()) {
      return;
    }
    const result = manyTraysResult(done, results);

    if (result.allDone) {
      const recorded = results
        .filter((entry) => isRecorded(entry.outcome))
        .map((entry) => ({
          eventId: (entry.outcome as { eventId: string }).eventId,
          containerId: entry.id,
          labelCode: entry.labelCode,
        }));
      doing = null;
      expanded = false;
      afterDone?.();
      onDone(result.message, recorded);
    } else {
      problem = result.message;
      onKeepOnly(result.failed);
    }
  }

  /** Finds active batch IDs for each tray, falling back to cached device data when offline. */
  async function loadBatchMap(): Promise<{
    byContainer: Record<string, string[]>;
    online: boolean;
  }> {
    const byContainer: Record<string, string[]> = {};
    const add = (containerId: string, batchId: string) => {
      const list = byContainer[containerId] ?? [];
      if (!list.includes(batchId)) {
        list.push(batchId);
        byContainer[containerId] = list;
      }
    };

    try {
      const { data, response } = await api.GET("/api/containers/active");
      if (response.ok && data) {
        rememberContainers(data);
        for (const container of data) {
          for (const line of container.contents) {
            if (line.notCounted || Number(line.quantity) > 0) {
              add(container.id, line.batchId);
            }
          }
        }
        return { byContainer, online: true };
      }
    } catch {
      // Offline or unreachable: fall back to what this device already remembers.
    }

    for (const container of rememberedContainers()) {
      for (const line of container.contents) {
        if (line.notCounted || Number(line.quantity) > 0) {
          add(container.id, line.batchId);
        }
      }
    }

    for (const row of rememberedProduction()) {
      if (row.notCounted || Number(row.quantity) > 0) {
        add(row.containerId, row.batchId);
      }
    }

    return { byContainer, online: false };
  }

  async function recordBulkLoss() {
    if (busy) return;
    busy = true;
    problem = "";
    const chosen = trays.map(({ id, labelCode, batchIds }) => ({
      id,
      labelCode,
      batchIds,
    }));
    const reason = lossReason;
    const reasonLabel =
      lossReasons.find((item) => item.reason === reason)?.label ?? reason;
    const trimmedNote = lossNote.trim();
    const record = screenWork.forCurrentPerson();

    const needsLookup = chosen.some(
      (tray) => !tray.batchIds || tray.batchIds.length === 0,
    );
    const { byContainer, online } = needsLookup
      ? await loadBatchMap()
      : { byContainer: {} as Record<string, string[]>, online: true };

    const results: { id: string; labelCode: string; outcome: Outcome }[] = [];

    for (const tray of chosen) {
      const batchIds =
        tray.batchIds && tray.batchIds.length > 0
          ? tray.batchIds
          : (byContainer[tray.id] ?? []);

      if (batchIds.length === 0) {
        results.push({
          id: tray.id,
          labelCode: tray.labelCode,
          outcome: online
            ? { kind: "refused", problem: "BelowZero" }
            : { kind: "unreachable" },
        });
        continue;
      }

      let trayOutcome: Outcome | null = null;
      for (const batchId of batchIds) {
        const outcome = await record(
          work.lose(tray.id, {
            batchId,
            quantity: 0,
            reason,
            all: true,
          }),
          i18n.t(i18n.m.work.manyTrays.lostWaiting, {
            code: tray.labelCode,
            reason: reasonLabel,
          }),
        );
        if (!isRecorded(outcome)) {
          trayOutcome = outcome;
          break;
        }
        if (!trayOutcome || outcome.kind === "queued") {
          trayOutcome = outcome;
        }
      }

      if (trayOutcome && isRecorded(trayOutcome) && trimmedNote) {
        const noteOutcome = await record(
          work.note(tray.id, { note: trimmedNote }),
          i18n.t(i18n.m.work.manyTrays.noteWaiting, { code: tray.labelCode }),
        );
        if (noteOutcome.kind === "queued" && trayOutcome.kind === "stored") {
          trayOutcome = noteOutcome;
        }
      }

      results.push({
        id: tray.id,
        labelCode: tray.labelCode,
        outcome: trayOutcome ?? { kind: "refused", problem: "BelowZero" },
      });
    }

    busy = false;
    if (!screenWork.isOpen()) {
      return;
    }
    const result = manyTraysResult(
      (_n, doneCount) =>
        i18n.plural(i18n.m.work.manyTrays.lostDone, doneCount, {
          reason: reasonLabel,
        }),
      results,
    );

    if (result.allDone) {
      doing = null;
      expanded = false;
      confirmingLoss = false;
      lossNote = "";
      onDone(result.message);
    } else {
      confirmingLoss = false;
      problem = result.message;
      onKeepOnly(result.failed);
    }
  }

  const allSown = $derived(
    trays.length > 0 && trays.every((tray) => tray.sown),
  );
  const allForSale = $derived(
    trays.length > 0 && trays.every((tray) => tray.forSale !== false),
  );
  /** The one that's most likely wanted next stands out, and the rest stay quiet beside it. */
  const likeliest = $derived<Doing>(
    allSown ? "germinated" : allForSale ? "ready" : "move",
  );
  const someSown = $derived(trays.some((tray) => tray.sown));
  const place = $derived(places.find((item) => item.id === placeId));
  const areaChoices = $derived(
    mergeTreatmentChoices(
      { areas: suggestedAreas },
      { areas: treatmentChoices.areas },
    ).areas,
  );
  const lossReasonLabel = $derived(
    lossReasons.find((item) => item.reason === lossReason)?.label ?? lossReason,
  );
</script>

<section
  bind:this={panel}
  class="many-trays form-card stack"
  class:filling
  class:collapsed={!expanded && !doing && !problem}
  aria-label={i18n.m.work.manyTrays.sectionAria}
>
  <div class="row many-trays-head">
    <strong>
      {i18n.plural(i18n.m.work.manyTrays.chosenCount, trays.length)}
    </strong>
    {#if !doing}
      {#if startWith === "treat"}
        <button
          type="button"
          disabled={busy}
          onclick={() => void start("treat")}
        >
          {i18n.m.common.next}
        </button>
      {:else}
        <button
          class="many-trays-toggle mobile-only"
          class:secondary={expanded}
          aria-expanded={expanded}
          aria-controls="many-trays-actions"
          onclick={() => (expanded = !expanded)}
        >
          {expanded
            ? i18n.m.work.manyTrays.hide
            : i18n.m.work.manyTrays.actions}
        </button>
      {/if}
    {/if}
    <button class="link-button" disabled={busy} onclick={onClear}>
      {i18n.m.common.clear}
    </button>
  </div>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if doing === "germinated"}
    <p>{i18n.plural(i18n.m.work.manyTrays.germinatedPrompt, trays.length)}</p>
    {#if !allSown}
      <p class="muted">{i18n.m.work.manyTrays.notAllSownWarning}</p>
    {/if}
    <div class="row">
      <button
        disabled={busy || !allSown}
        onclick={() =>
          forEachTray(
            (id) => work.germinatedWithoutCount(id),
            (labelCode) =>
              i18n.t(i18n.m.work.manyTrays.germinatedWaiting, {
                code: labelCode,
              }),
            (_n, doneCount) =>
              i18n.plural(i18n.m.work.manyTrays.germinatedDone, doneCount),
          )}
      >
        {i18n.m.work.manyTrays.recordGermination}
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        {i18n.m.common.cancel}
      </button>
    </div>
  {:else if doing === "ready"}
    <p>{i18n.plural(i18n.m.work.manyTrays.readyPrompt, trays.length)}</p>
    <div class="row">
      <button
        disabled={busy}
        onclick={() =>
          forEachTray(
            (id) => work.ready(id),
            (labelCode) =>
              i18n.t(i18n.m.work.manyTrays.readyWaiting, { code: labelCode }),
            (_n, doneCount) =>
              i18n.plural(i18n.m.work.manyTrays.readyDone, doneCount),
          )}
      >
        {i18n.m.work.manyTrays.markReady}
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        {i18n.m.common.cancel}
      </button>
    </div>
  {:else if doing === "move"}
    <label>
      {i18n.plural(i18n.m.work.manyTrays.moveLabel, trays.length)}
      <select bind:value={placeId} disabled={busy || places.length === 0}>
        {#each places as item (item.id)}
          <option value={item.id}>{item.label}</option>
        {/each}
      </select>
    </label>
    {#if places.length === 0}
      <p class="muted">{i18n.m.work.manyTrays.noPlacesSaved}</p>
    {:else if placesFromDevice}
      <p class="muted" role="status">
        {i18n.m.work.manyTrays.placesFromDevice}
      </p>
    {/if}
    <div class="row">
      <button
        disabled={busy || !placeId}
        onclick={() =>
          forEachTray(
            (id) => work.move(id, { locationId: placeId }),
            (labelCode) =>
              i18n.t(i18n.m.work.manyTrays.movedWaiting, {
                code: labelCode,
                place: place?.label ?? i18n.m.work.manyTrays.theNewPlace,
              }),
            (_n, doneCount) =>
              i18n.plural(i18n.m.work.manyTrays.movedDone, doneCount, {
                place: place?.label ?? i18n.m.work.manyTrays.theNewPlace,
              }),
          )}
      >
        {i18n.m.work.manyTrays.moveThem}
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        {i18n.m.common.cancel}
      </button>
    </div>
  {:else if doing === "treat"}
    <label>
      {i18n.m.work.manyTrays.productLabel}
      <input bind:value={product} autocomplete="off" disabled={busy} />
    </label>
    {#if treatmentChoices.products.length > 0}
      <div class="choice-row" aria-label={i18n.m.tray.treat.productsUsedAria}>
        {#each treatmentChoices.products as choice (choice)}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            aria-pressed={product === choice}
            onclick={() => (product = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <label>
      {i18n.m.work.manyTrays.mappLabel}
      <input
        bind:value={mappNumber}
        maxlength="40"
        autocomplete="off"
        placeholder={i18n.m.work.manyTrays.mappPlaceholder}
        disabled={busy}
      />
    </label>
    <label>
      {i18n.m.work.manyTrays.doseLabel}
      <input bind:value={dose} autocomplete="off" disabled={busy} />
    </label>
    {#if treatmentChoices.doses.length > 0}
      <div class="choice-row" aria-label={i18n.m.tray.treat.dosesUsedAria}>
        {#each treatmentChoices.doses as choice (choice)}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            aria-pressed={dose === choice}
            onclick={() => (dose = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <label>
      {i18n.m.work.manyTrays.areaTreatedLabel}
      <input bind:value={area} autocomplete="off" disabled={busy} />
    </label>
    {#if areaChoices.length > 0}
      <div class="choice-row" aria-label={i18n.m.tray.treat.areasUsedAria}>
        {#each areaChoices as choice (choice)}
          <button
            type="button"
            class="secondary"
            disabled={busy}
            aria-pressed={area === choice}
            onclick={() => (area = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <p class="muted">{i18n.m.work.manyTrays.plantsAutoRecorded}</p>
    <div class="row">
      <button
        disabled={busy || !product.trim() || !dose.trim() || !area.trim()}
        onclick={() => {
          const usedProduct = product.trim();
          const usedDose = dose.trim();
          const usedArea = area.trim();
          const usedMapp = mappNumber.trim();
          void forEachTray(
            (id) =>
              work.treat(id, {
                product: usedProduct,
                dose: usedDose,
                area: usedArea,
                ...(usedMapp ? { mappNumber: usedMapp } : {}),
              }),
            (labelCode) =>
              i18n.t(i18n.m.work.manyTrays.treatedWaiting, {
                code: labelCode,
                product: usedProduct,
              }),
            (_n, doneCount) =>
              i18n.plural(i18n.m.work.manyTrays.treatedDone, doneCount, {
                product: usedProduct,
              }),
            () => {
              treatmentChoices = rememberTreatmentUsed({
                product: usedProduct,
                dose: usedDose,
                area: usedArea,
              });
            },
          );
        }}
      >
        {i18n.m.work.manyTrays.recordTreatment}
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        {i18n.m.common.cancel}
      </button>
    </div>
    {#if !busy && (!product.trim() || !dose.trim() || !area.trim())}
      <p class="muted">{i18n.m.work.manyTrays.fillTreatmentHint}</p>
    {/if}
  {:else if doing === "note"}
    <label>
      {i18n.m.work.manyTrays.noteLabel}
      <input bind:value={noteText} autocomplete="off" disabled={busy} />
    </label>
    <p class="muted">{i18n.m.work.manyTrays.notePrivacyHint}</p>
    <div class="row">
      <button
        disabled={busy || !noteText.trim()}
        onclick={() =>
          forEachTray(
            (id) => work.note(id, { note: noteText.trim() }),
            (labelCode) =>
              i18n.t(i18n.m.work.manyTrays.noteWaiting, { code: labelCode }),
            (_n, doneCount) =>
              i18n.plural(i18n.m.work.manyTrays.noteDone, doneCount),
            () => (noteText = ""),
          )}
      >
        <FileText size={16} aria-hidden="true" />
        {i18n.m.work.manyTrays.recordNote}
      </button>
      <button class="secondary" disabled={busy} onclick={cancelDoing}>
        {i18n.m.common.cancel}
      </button>
    </div>
    {#if !busy && !noteText.trim()}
      <p class="muted">{i18n.m.work.manyTrays.typeNoteFirst}</p>
    {/if}
  {:else if doing === "lost"}
    <p>{i18n.plural(i18n.m.work.manyTrays.lostPrompt, trays.length)}</p>
    <label>
      {i18n.m.work.manyTrays.lostReasonLabel}
      <select bind:value={lossReason} disabled={busy || confirmingLoss}>
        {#each lossReasons as option (option.reason)}
          <option value={option.reason}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      {i18n.m.work.manyTrays.lostNoteLabel}
      <input
        bind:value={lossNote}
        autocomplete="off"
        disabled={busy || confirmingLoss}
      />
    </label>
    <p class="muted">{i18n.m.work.manyTrays.notePrivacyHint}</p>
    {#if confirmingLoss}
      <div class="card caution stack tight" role="alert">
        <p>
          <strong>
            {i18n.plural(i18n.m.work.manyTrays.lostConfirmTitle, trays.length, {
              reason: lossReasonLabel,
            })}
          </strong>
          {i18n.plural(i18n.m.work.manyTrays.lostConfirmEmpty, trays.length)}
          {#if lossNote.trim()}
            {i18n.plural(
              i18n.m.work.manyTrays.lostConfirmWithNote,
              trays.length,
            )}
          {/if}
        </p>
        <div class="row">
          <button class="danger" disabled={busy} onclick={recordBulkLoss}>
            <Trash2 size={16} aria-hidden="true" />
            {i18n.plural(i18n.m.work.manyTrays.yesMarkLost, trays.length)}
          </button>
          <button
            class="secondary"
            disabled={busy}
            onclick={() => (confirmingLoss = false)}
          >
            {i18n.m.work.manyTrays.goBack}
          </button>
        </div>
      </div>
    {:else}
      <div class="row">
        <button
          class="danger"
          disabled={busy || !lossReason}
          onclick={() => {
            confirmingLoss = true;
            problem = "";
          }}
        >
          <Trash2 size={16} aria-hidden="true" />
          {i18n.plural(i18n.m.work.manyTrays.markLostButton, trays.length)}
        </button>
        <button class="secondary" disabled={busy} onclick={cancelDoing}>
          {i18n.m.common.cancel}
        </button>
      </div>
    {/if}
  {:else if startWith !== "treat"}
    <div class="many-trays-actions" id="many-trays-actions">
      {#if allSown}
        <button onclick={() => void start("germinated")}>
          {i18n.m.work.manyTrays.actionButtons.germinated}
        </button>
      {/if}
      {#if allForSale}
        <button
          class:secondary={likeliest !== "ready"}
          onclick={() => void start("ready")}
        >
          {i18n.m.work.manyTrays.actionButtons.markReady}
        </button>
      {/if}
      <button
        class:secondary={likeliest !== "move"}
        onclick={() => void start("move")}
      >
        {i18n.m.work.manyTrays.actionButtons.move}
      </button>
      <button class="secondary" onclick={() => void start("treat")}>
        {i18n.m.work.manyTrays.actionButtons.treated}
      </button>
      <button class="secondary" onclick={() => void start("note")}>
        <FileText size={16} aria-hidden="true" />
        {i18n.m.work.manyTrays.actionButtons.note}
      </button>
      <button class="secondary destructive" onclick={() => void start("lost")}>
        <Trash2 size={16} aria-hidden="true" />
        {i18n.m.work.manyTrays.actionButtons.lost}
      </button>
      <button
        class="secondary"
        onclick={() => onLabels(trays.map((tray) => tray.labelCode))}
      >
        {i18n.m.work.manyTrays.actionButtons.printLabels}
      </button>
    </div>
    {#if !allForSale}
      <p class="muted many-trays-note">
        {i18n.m.work.manyTrays.markReadyHiddenNote}
      </p>
    {/if}
    {#if someSown && !allSown}
      <p class="muted many-trays-note">
        {i18n.m.work.manyTrays.germinatedHiddenNote}
      </p>
    {/if}
  {/if}
  {#if busy}<p class="muted" role="status">
      {i18n.m.work.manyTrays.recording}
    </p>{/if}
</section>

<style>
  /* On a phone a form leaves the bottom of the screen and takes its place at the end of the page. Pinned there, the
     keyboard would cover the button that saves it, with no way to scroll to it. It also has to give up the layer it
     had there, or it would scroll over the bottom bar. */
  @media (max-width: 899.98px) {
    .many-trays.filling {
      position: static;
      z-index: auto;
      max-height: none;
      overflow: visible;
    }
  }

  .many-trays .many-trays-actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .many-trays .many-trays-actions > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  @media (min-width: 640px) {
    .many-trays .many-trays-actions {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
    }

    .many-trays .many-trays-actions > :last-child:nth-child(odd) {
      grid-column: auto;
    }
  }
</style>
