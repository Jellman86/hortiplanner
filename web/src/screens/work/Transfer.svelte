<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { formatNumber, i18n } from "../../lib/i18n";
  import {
    rememberPlaces,
    rememberPotSizes,
    rememberedPlaces,
    rememberedPotSizes,
  } from "../../lib/offline";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import { trayPlaces, type Place } from "../../lib/places";
  import { nextPotSize, quantityPresets } from "../../lib/tray";
  import {
    lastCellSize,
    layoutForRequest,
    suggestedTrays,
    trayLayoutShort,
    trayLayoutShortLower,
    typedCellSize,
  } from "../../lib/trayLayout";
  import {
    missingFromSize,
    mostTraySizes,
    newTraySize,
    plantsIn,
    traySizeWords,
    withAnotherSize,
    withoutSize,
    type MadeTray,
    type TraySize,
  } from "../../lib/traySizes";
  import type { Schemas } from "../../lib/types";
  import {
    countedSinceNote,
    isRecorded,
    outcomeProblem,
    plantName,
    retainIdentity,
    work,
    type WorkRequest,
  } from "../../lib/work";
  import LoadError from "../LoadError.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import FormFooter from "../FormFooter.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import InlineAddPotSize from "./InlineAddPotSize.svelte";
  import Stepper from "./Stepper.svelte";
  import TrayLayoutPicker from "./TrayLayoutPicker.svelte";

  let {
    container,
    when,
    workDay,
    onChangeDay,
    type,
    isOwner = false,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    /** When the work was done, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    type: "PottedOn" | "PrickedOut";
    isOwner?: boolean;
    onDone: (
      message: string,
      eventId: string,
      newLabel?: string,
      madeTrays?: MadeTray[],
    ) => void;
    onCancel: () => void;
  } = $props();

  const id = $props.id();
  let chosen = $state<string | null>(null);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let potSizeId = $state("");
  let places = $state<{ id: string; label: string }[]>([]);
  let chosenLocationId = $state("");
  let kind = $state<Schemas["ContainerKind"]>("PotGroup");
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();

  // Over a total of several sizes, which is added up rather than asked for.
  const allTaken = $derived(
    type === "PottedOn"
      ? i18n.m.work.transfer.allTakenPotOn
      : i18n.m.work.transfer.allTakenPrickOut,
  );
  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );

  // From a tray nobody counted, or only roughly, the count is made here: how many taken and how many left.
  const counting = $derived(line.notCounted || !!line.rough);
  // Usually the whole lot moves on, into the next size up. From a rough guess, start from the guess.
  const usual = $derived(line.notCounted ? 1 : Number(line.quantity));
  // One tray after another usually goes into the same size of module tray, so pricking out starts with the last one.
  function firstSize(quantity: number): TraySize {
    const cellsPerTray = type === "PrickedOut" ? lastCellSize() : null;
    return newTraySize({
      quantity,
      modules: type === "PrickedOut",
      cellsPerTray,
      customCellSize: typedCellSize(cellsPerTray),
      trays: suggestedTrays(quantity, cellsPerTray),
    });
  }

  // Nearly always one size of tray. With more, each has its own count and label, and one is open at a time.
  let sizes = $state<TraySize[]>([untrack(() => firstSize(usual))]);
  // With the size already known, the trays and the place take one line each until someone presses Change.
  let brief = $state(untrack(() => sizes[0].cellsPerTray != null));
  let placeShut = $state(true);
  let filling = $state(0);
  const severalSizes = $derived(sizes.length > 1);
  const quantity = $derived(plantsIn(sizes));
  // Keep the last size even when it is closed, so Add can still split its full trays.
  let editing = $state(true);
  const limit = $derived(counting ? 1_000_000 : Number(line.quantity));
  const tooMany = $derived(Math.max(0, quantity - limit));
  const tooManyWords = $derived(
    counting
      ? i18n.m.work.transfer.limitMillion
      : i18n.t(i18n.m.work.transfer.tooManyOverLimit, {
          over: formatNumber(tooMany, i18n.locale),
          available: formatNumber(Number(line.quantity), i18n.locale),
        }),
  );
  // A different destination takes a single count. Keep the tray drafts if someone switches back.
  let other = $state(newTraySize());
  const moving = $derived(
    kind === "Tray" ? sizes : [severalSizes ? other : sizes[0]],
  );

  // Choosing another plant from a mixed tray starts its count again.
  $effect(() => {
    void line.batchId;
    const start = usual;
    untrack(() => {
      sizes = [firstSize(start)];
      brief = kind === "Tray" && sizes[0].cellsPerTray != null;
      placeShut = true;
      editing = true;
      answer = null;
      asked = false;
      leftCount = 10;
      leftEntry = null;
      filling = 0;
    });
  });

  // The tray picker does this once it's open.
  $effect(() => {
    if (!brief) return;
    const trays = suggestedTrays(sizes[0].quantity, sizes[0].cellsPerTray);
    untrack(() => (sizes[0].trays = trays));
  });

  // For a tray nobody counted: none left, leave the rest uncounted, or estimate roughly how many are left.
  let answer = $state<"none" | "some-uncounted" | "some-rough" | null>(null);
  let leftCount = $state(10);
  const keepUncounted = $derived(counting && answer === "some-uncounted");
  const leftRough = $derived(counting && answer === "some-rough");
  const left = $derived(
    answer === "none" ? 0 : answer === "some-rough" ? leftCount : null,
  );
  let leftEntry = $state<string | null>(null);
  let asked = $state(false);
  const missingTrayAnswer = $derived(asked && counting && answer === null);
  const countEventId = crypto.randomUUID();

  let potSizesUnavailable = $state(false);
  let potSizesFromDevice = $state(false);
  let placesFromDevice = $state(false);
  let placesFailed = $state(false);
  let loading = $state(true);

  // Pricking out usually goes into a tray of modules; potting on into a group of pots.
  // svelte-ignore state_referenced_locally
  kind = type === "PrickedOut" ? "Tray" : "PotGroup";

  onMount(() => {
    void loadPots();
    void loadPlaces();
  });

  async function loadPlaces() {
    placesFromDevice = false;
    placesFailed = false;
    let all: Place[];
    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/locations", { signal }),
      );
      if (response.ok && Array.isArray(data)) {
        rememberPlaces(data);
        all = data;
      } else {
        all = rememberedPlaces() as Place[];
        if (all.length > 0) {
          placesFromDevice = true;
        } else {
          placesFailed = true;
        }
      }
    } catch {
      all = rememberedPlaces() as Place[];
      if (all.length > 0) {
        placesFromDevice = true;
      } else {
        placesFailed = true;
      }
    }
    places = trayPlaces(all);
    chosenLocationId =
      container.locationId &&
      places.some((place) => place.id === container.locationId)
        ? container.locationId
        : "";
  }

  async function reloadPotSizesAfterAdd(createdId: string) {
    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/pot-sizes", { signal }),
      );
      if (response.ok && Array.isArray(data)) {
        rememberPotSizes(data);
        potSizes = data;
        potSizesUnavailable = false;
        potSizesFromDevice = false;
        potSizeId = createdId;
      }
    } catch {
      problem = i18n.m.work.transfer.potSizesRefreshFailed;
    }
  }

  async function loadPots() {
    loading = true;
    potSizesUnavailable = false;
    const currentPotSizeId =
      container.kind === "Tray" ? null : container.potSizeId;
    potSizesFromDevice = false;
    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/pot-sizes", { signal }),
      );
      if (response.ok && Array.isArray(data)) {
        rememberPotSizes(data);
        potSizes = data;
        potSizeId = nextPotSize(potSizes, currentPotSizeId);
        return;
      }
      const saved = rememberedPotSizes();
      if (saved.length > 0) {
        potSizes = saved;
        potSizesFromDevice = true;
        potSizeId = nextPotSize(potSizes, currentPotSizeId);
        return;
      }
      potSizesUnavailable = true;
    } catch {
      const saved = rememberedPotSizes();
      if (saved.length > 0) {
        potSizes = saved;
        potSizesFromDevice = true;
        potSizeId = nextPotSize(potSizes, currentPotSizeId);
      } else {
        potSizesUnavailable = true;
      }
    } finally {
      loading = false;
    }
  }

  /** What this size could still take: the plants with no tray yet, and its own. */
  function presetsFor(index: number) {
    if (counting) return [24, 40, 60, 84];
    const rest =
      Number(line.quantity) - quantity + (sizes[index]?.quantity ?? 0);
    return rest > 0
      ? [
          {
            label: i18n.t(i18n.m.work.transfer.theRestPreset, {
              count: formatNumber(rest, i18n.locale),
            }),
            value: rest,
          },
        ]
      : [];
  }

  async function focus(part: string) {
    await tick();
    const target = document.getElementById(`${id}-${part}`);
    const field =
      target?.querySelector<HTMLElement>('input[aria-invalid="true"]') ??
      target;
    if (!field) return;
    if (field.getAttribute("role") === "group") {
      // Safari gives the focus to a group that can take it whenever a button inside is pressed, and scrolls the group
      // into view, so the button slides from under the finger and nothing happens. It can only take it from here.
      field.tabIndex = -1;
      field.addEventListener("blur", () => field.removeAttribute("tabindex"), {
        once: true,
      });
    }
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: "center" });
  }

  function openSize(index: number) {
    filling = index;
    editing = true;
    void focus(`size-${index}`);
  }

  function showProblem(index: number) {
    filling = index;
    editing = true;
    const size = sizes[index];
    const inCount = size.invalidEntry != null || size.quantity < 1 || tooMany;
    if (!inCount) brief = false;
    void focus(inCount ? `count-${index}` : "layout");
  }

  function changeTrays() {
    brief = false;
    void focus("size-0");
  }

  function changePlace() {
    placeShut = false;
    void focus("place");
  }

  function saveSize() {
    if (tooMany || traySizeWords(sizes[filling]).warning) {
      showProblem(filling);
      return;
    }
    editing = false;
    void focus(`size-${filling}`);
  }

  function addSize() {
    if (sizes.length >= mostTraySizes) return;
    const incomplete = sizes.findIndex((size) => missingFromSize(size));
    if (tooMany || incomplete >= 0) {
      showProblem(incomplete >= 0 ? incomplete : filling);
      return;
    }
    // A smaller manually chosen tray can be intentional. Allow Add to put the excess in the next size.
    const next = withAnotherSize(sizes, filling, counting ? null : limit);
    const invalid = sizes.findIndex(
      (_, index) => traySizeWords(next[index]).warning,
    );
    if (invalid >= 0) {
      showProblem(invalid);
      return;
    }
    sizes = next;
    openSize(sizes.length - 1);
  }

  function removeSize(index: number) {
    sizes = withoutSize(sizes, index);
    if (index === filling) editing = false;
    filling = Math.min(
      filling > index ? filling - 1 : filling,
      sizes.length - 1,
    );
    void focus(editing || severalSizes ? `size-${filling}` : "add");
  }

  function kindChanged(event: Event) {
    const next = (event.currentTarget as HTMLSelectElement)
      .value as Schemas["ContainerKind"];
    if (kind === "Tray" && next !== "Tray" && severalSizes) {
      other = newTraySize({ quantity: Math.max(1, Math.min(limit, quantity)) });
    }
    kind = next;
    if (kind !== "Tray" && brief) {
      brief = false;
      void focus("into");
    }
    if (kind === "Tray" && !severalSizes) editing = true;
  }

  let pending: WorkRequest | null = null;
  async function record() {
    if (busy) return;
    asked = true;
    if (kind !== "Tray" && (loading || potSizesUnavailable)) {
      void focus("connection");
      return;
    }
    if (kind === "Tray") {
      const invalid = sizes.findIndex((size) => traySizeWords(size).warning);
      if (invalid >= 0 || tooMany) {
        showProblem(invalid >= 0 ? invalid : filling);
        return;
      }
    } else if (
      moving[0].invalidEntry != null ||
      moving[0].quantity < 1 ||
      moving[0].quantity > limit
    ) {
      void focus("count");
      return;
    }
    if (missingTrayAnswer || (leftRough && leftEntry != null)) {
      void focus("left");
      return;
    }
    busy = true;
    problem = "";
    const [first, ...others] = moving;
    pending = retainIdentity(
      work.transfer(
        container.id,
        {
          type,
          batchId: line.batchId,
          quantity: first.quantity,
          containerKind: kind,
          potSizeId: kind === "Tray" ? null : potSizeId || null,
          locationId: chosenLocationId || null,
          leftInTray: counting ? left : null,
          leftRough,
          keepUncounted,
          countEventId: counting ? countEventId : null,
          ...layoutForRequest(kind, first.trays, first.cellsPerTray),
          ...(others.length > 0
            ? {
                otherSizes: others.map((size) => ({
                  eventId: size.eventId,
                  quantity: size.quantity,
                  trays: size.trays,
                  ...(size.cellsPerTray == null
                    ? {}
                    : { cellsPerTray: size.cellsPerTray }),
                })),
              }
            : {}),
        },
        when,
      ),
      pending,
    );
    const m = i18n.m.work.transfer;
    const plants = plantName(line.commonName, line.variety);
    const movedCount = plantsIn(moving);
    const movedCountText =
      i18n.locale === "en"
        ? String(movedCount)
        : formatNumber(movedCount, i18n.locale);
    const message = i18n.t(
      type === "PottedOn" ? m.queuedPotOn : m.queuedPrickOut,
      { count: movedCountText, plant: plants },
    );
    const remainingWords = (() => {
      if (!counting) {
        const remaining = Number(line.quantity) - movedCount;
        if (remaining > 0) {
          return i18n.plural(m.remainingCounted, remaining, {
            code: container.labelCode,
          });
        }
        return "";
      }
      if (leftRough && left !== null && left > 0) {
        return i18n.plural(m.remainingRough, left, {
          code: container.labelCode,
        });
      }
      if (keepUncounted) {
        return i18n.t(m.remainingSome, { code: container.labelCode });
      }
      return "";
    })();
    const queuedDescription = workDay
      ? withRecordedDay(message, workDay)
      : message;
    const outcome = await screenWork.record(pending, queuedDescription);

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      if (outcome.kind === "stored") {
        const labels = [
          outcome.labelCode ?? "",
          ...(outcome.otherSizes ?? []).map((size) => size.labelCode),
        ];
        onDone(
          others.length > 0
            ? i18n.t(
                type === "PottedOn"
                  ? m.donePotOnMultiStored
                  : m.donePrickOutMultiStored,
                {
                  count: movedCountText,
                  plant: plants,
                  sizes: formatNumber(sizes.length, i18n.locale),
                  remaining: remainingWords,
                  countedNote: countedSinceNote(outcome),
                },
              )
            : i18n.t(
                type === "PottedOn"
                  ? m.donePotOnSingleStored
                  : m.donePrickOutSingleStored,
                {
                  count: movedCountText,
                  plant: plants,
                  remaining: remainingWords,
                  label: outcome.labelCode ?? "",
                  countedNote: countedSinceNote(outcome),
                },
              ),
          outcome.eventId,
          outcome.labelCode,
          others.length > 0
            ? sizes.map((size, index) => ({
                eventId: index === 0 ? outcome.eventId : size.eventId,
                labelCode: labels[index] ?? "",
                words: i18n.plural(m.madeTrayWords, size.quantity, {
                  trays:
                    trayLayoutShortLower(size.trays, size.cellsPerTray) ??
                    traySizeWords(size).trays,
                }),
              }))
            : undefined,
        );
      } else {
        onDone(
          others.length > 0
            ? i18n.t(
                type === "PottedOn"
                  ? m.donePotOnMultiQueued
                  : m.donePrickOutMultiQueued,
                {
                  count: movedCountText,
                  plant: plants,
                  sizes: formatNumber(sizes.length, i18n.locale),
                  remaining: remainingWords,
                },
              )
            : i18n.t(
                type === "PottedOn"
                  ? m.donePotOnSingleQueued
                  : m.donePrickOutSingleQueued,
                {
                  count: movedCountText,
                  plant: plants,
                  remaining: remainingWords,
                },
              ),
          outcome.eventId,
        );
      }
    } else {
      busy = false;
      problem = outcomeProblem(outcome, pending.url);
      void focus("failure");
    }
  }

  const allSizesParts = $derived.by(() => {
    const m = i18n.m.work.transfer;
    const qtyText =
      i18n.locale === "en"
        ? String(quantity)
        : formatNumber(quantity, i18n.locale);
    const sizesText = formatNumber(sizes.length, i18n.locale);
    if (tooMany) {
      return i18n.parts(m.allSizesTooMany, {
        quantity: qtyText,
        sizes: sizesText,
        over: formatNumber(tooMany, i18n.locale),
      });
    }
    if (!counting) {
      return quantity === limit
        ? i18n.parts(m.allSizesNoneLeft, {
            quantity: qtyText,
            sizes: sizesText,
          })
        : i18n.parts(m.allSizesLeaving, {
            quantity: qtyText,
            sizes: sizesText,
            left: formatNumber(limit - quantity, i18n.locale),
          });
    }
    return i18n.parts(m.allSizesPlain, {
      quantity: qtyText,
      sizes: sizesText,
    });
  });
</script>

{#snippet addButton()}
  {#if sizes.length < mostTraySizes}
    <button type="button" class="secondary" id={`${id}-add`} onclick={addSize}>
      <Plus size={18} aria-hidden="true" />
      {i18n.m.work.transfer.addAnotherTraySize}
    </button>
  {:else}
    <p>{i18n.m.work.transfer.maxTraySizesNote}</p>
  {/if}
{/snippet}

{#snippet count(size: TraySize, index: number)}
  {@const multiple = kind === "Tray" && severalSizes}
  {@const warning =
    size.invalidEntry != null
      ? null
      : size.quantity < 1
        ? !counting && presetsFor(index).length === 0
          ? i18n.m.work.transfer.everyPlantHasTray
          : i18n.m.work.trayLayoutPicker.sayHowManyPlants
        : multiple && tooMany
          ? tooManyWords
          : null}
  <div
    class="stack count"
    role="group"
    id={kind === "Tray" ? `${id}-count-${index}` : `${id}-count`}
    aria-labelledby={`${id}-plants`}
    aria-describedby={warning ? `${id}-warning` : undefined}
  >
    <p id={`${id}-plants`} class="size-question">
      {multiple
        ? i18n.m.work.transfer.howManyIntoThese
        : type === "PottedOn"
          ? i18n.m.work.transfer.howManyPotOn
          : i18n.m.work.transfer.howManyPrickOut}
    </p>
    <Stepper
      bind:value={size.quantity}
      bind:invalidEntry={size.invalidEntry}
      max={limit}
      presets={multiple || counting
        ? presetsFor(index)
        : quantityPresets(limit)}
    />
    {#if warning}
      <p id={`${id}-warning`} class="size-warning" aria-live="polite">
        {warning}
      </p>
    {/if}
  </div>
{/snippet}

{#snippet countingNote()}
  {#if counting}
    <p>
      {line.rough
        ? i18n.t(i18n.m.work.transfer.roughCountIntro, {
            count: formatNumber(Number(line.quantity), i18n.locale),
          })
        : i18n.m.work.transfer.uncountedIntro}
    </p>
  {/if}
{/snippet}

{#snippet destination()}
  <div class="destination">
    <label>
      {i18n.m.work.transfer.goingIntoLabel}
      <select id={`${id}-into`} value={kind} onchange={kindChanged}>
        <option value="PotGroup">
          {i18n.m.work.startBatch.containerKinds.PotGroup}
        </option>
        <option value="Tray">
          {i18n.m.work.startBatch.containerKinds.Tray}
        </option>
        <option value="BenchLot">
          {i18n.m.work.startBatch.containerKinds.BenchLot}
        </option>
        <option value="GardenBed">
          {i18n.m.work.startBatch.containerKinds.GardenBed}
        </option>
      </select>
    </label>
    {#if kind !== "Tray" && !loading && !potSizesUnavailable && potSizes.length === 0}
      <div class="stack tight">
        <span class="field-label">
          {i18n.m.work.transfer.newPotSizeLabel}
        </span>
        {#if isOwner}
          <InlineAddPotSize onAdded={reloadPotSizesAfterAdd} />
        {:else}
          <p class="muted">{i18n.m.work.transfer.noPotSizesStaff}</p>
        {/if}
      </div>
    {:else if kind !== "Tray"}
      <label>
        {i18n.m.work.transfer.newPotSizeLabel}
        <select bind:value={potSizeId}>
          {#each potSizes as size (size.id)}
            <option value={size.id}>{size.name}</option>
          {/each}
        </select>
      </label>
    {/if}
    <label>
      {i18n.m.work.transfer.placeLabel}
      <select id={`${id}-place`} bind:value={chosenLocationId}>
        <option value="">
          {container.locationName
            ? i18n.t(i18n.m.work.transfer.keepCurrentPlace, {
                place: container.locationName,
              })
            : i18n.m.work.transfer.sameAsCurrentTray}
        </option>
        {#each places as place (place.id)}
          <option value={place.id}>{place.label}</option>
        {/each}
      </select>
    </label>
  </div>
  {#if placesFailed}
    <LoadError
      message={i18n.m.work.transfer.placesFailed}
      onRetry={() => void loadPlaces()}
    />
  {:else if placesFromDevice}
    <LoadError
      message={i18n.m.work.transfer.placesFromDevice}
      onRetry={() => void loadPlaces()}
    />
  {/if}
  {#if potSizesFromDevice}
    <LoadError
      message={i18n.m.work.transfer.potSizesFromDevice}
      onRetry={() => void loadPots()}
    />
  {/if}
  {#if !loading && !potSizesUnavailable && potSizes.length > 0 && kind === "PotGroup" && !potSizeId}
    <p class="caution">{i18n.m.work.transfer.noPotSizeCostWarning}</p>
  {/if}
{/snippet}

<ActionFrame
  title={type === "PottedOn"
    ? i18n.m.work.transfer.potOnTitle
    : i18n.m.work.transfer.prickOutTitle}
  problem=""
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  <div class="transfer stack" inert={busy} aria-busy={busy}>
    <BatchChoice lines={container.contents} bind:selected={chosen} />
    {#if kind !== "Tray" && (loading || potSizesUnavailable)}
      <div id={`${id}-connection`} tabindex="-1" class="stack" role="alert">
        {#if loading}
          <p>{i18n.m.work.transfer.loadingPotSizes}</p>
        {:else}
          <p class="problem">{i18n.m.work.transfer.potSizesUnavailable}</p>
          <button type="button" class="secondary" onclick={loadPots}>
            {i18n.m.common.tryAgain}
          </button>
        {/if}
      </div>
    {/if}
    {#if brief}
      {@render countingNote()}
      <section
        class="size open brief"
        aria-label={i18n.m.work.transfer.traySizesAria}
      >
        {@render count(sizes[0], 0)}
      </section>
      <section class="size line">
        <div class="line-words">
          <strong data-testid="same-size">
            {trayLayoutShort(sizes[0].trays, sizes[0].cellsPerTray)}
          </strong>
          <span class="muted">{i18n.m.work.transfer.sameSizeAsLast}</span>
        </div>
        <button
          type="button"
          class="secondary"
          aria-label={i18n.m.work.transfer.changeTraysAria}
          onclick={changeTrays}
        >
          <Pencil size={16} aria-hidden="true" />
          {i18n.m.common.change}
        </button>
      </section>
      {#if placeShut}
        <section class="size line">
          <div class="line-words">
            {#if container.locationName}
              <strong>{container.locationName}</strong>
            {/if}
            <span class="muted">{i18n.m.work.transfer.staysInPlace}</span>
          </div>
          <button
            type="button"
            class="secondary"
            aria-label={i18n.m.work.transfer.changePlaceAria}
            onclick={changePlace}
          >
            <Pencil size={16} aria-hidden="true" />
            {i18n.m.common.change}
          </button>
        </section>
      {:else}
        {@render destination()}
      {/if}
    {:else}
      {@render destination()}
      {@render countingNote()}
    {/if}
    {#if brief}
      <!-- Its count and trays are above. -->
    {:else if kind === "Tray"}
      <div
        class="sizes"
        role="group"
        aria-label={i18n.m.work.transfer.traySizesAria}
      >
        {#each sizes as size, index (size.eventId)}
          {@const open = editing && index === filling}
          {@const words = traySizeWords(size)}
          <section
            class="size"
            class:open
            aria-labelledby={`${id}-size-${index}`}
          >
            <div class="size-top">
              <h2
                id={`${id}-size-${index}`}
                tabindex="-1"
                aria-describedby={!open ? `${id}-summary-${index}` : undefined}
              >
                {i18n.t(i18n.m.work.transfer.traySizeHeading, {
                  number: formatNumber(index + 1, i18n.locale),
                })}
              </h2>
              {#if !open}
                <button
                  type="button"
                  class="secondary"
                  aria-label={i18n.t(i18n.m.work.transfer.changeTraySizeAria, {
                    number: formatNumber(index + 1, i18n.locale),
                  })}
                  onclick={() => openSize(index)}
                >
                  <Pencil size={16} aria-hidden="true" />
                  {i18n.m.common.change}
                </button>
              {/if}
              {#if severalSizes}
                <button
                  type="button"
                  class="secondary"
                  aria-label={i18n.t(i18n.m.work.transfer.removeTraySizeAria, {
                    number: formatNumber(index + 1, i18n.locale),
                  })}
                  onclick={() => removeSize(index)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {i18n.m.common.remove}
                </button>
              {/if}
            </div>
            {#if open}
              <div class="questions">
                {@render count(size, index)}
                <TrayLayoutPicker
                  bind:trays={size.trays}
                  bind:traysChosen={size.traysChosen}
                  bind:modules={size.modules}
                  bind:customCellSize={size.customCellSize}
                  bind:cellsPerTray={size.cellsPerTray}
                  problemId={`${id}-layout`}
                  plants={size.invalidEntry == null ? size.quantity : null}
                />
              </div>
              <div class="size-actions">
                <button type="button" class="secondary" onclick={saveSize}>
                  <Check size={16} aria-hidden="true" />
                  {i18n.m.work.transfer.finishTraySize}
                </button>
                {@render addButton()}
              </div>
            {:else}
              <div class="size-words" id={`${id}-summary-${index}`}>
                {#if size.invalidEntry == null}
                  <strong>
                    {i18n.plural(
                      i18n.m.work.transfer.plantsCount,
                      size.quantity,
                    )}
                  </strong>
                {/if}
                <span>
                  {words.warning
                    ? words.trays
                    : trayLayoutShort(
                        size.trays,
                        size.cellsPerTray,
                        size.quantity,
                      )}
                </span>
                {#if words.warning}<p class="size-warning">
                    {words.warning}
                  </p>{/if}
              </div>
            {/if}
          </section>
        {/each}
      </div>
      {#if !editing}
        <div class="size-actions">{@render addButton()}</div>
      {/if}
      {#if severalSizes}
        <div class="stack" aria-live="polite" aria-atomic="true">
          {#if sizes.some((size) => size.invalidEntry != null)}
            <p class="size-warning">
              {i18n.m.work.transfer.checkCountsBeforeContinue}
            </p>
          {:else}
            <p>{allTaken}</p>
            <p
              class="all-sizes"
              class:over={tooMany > 0}
              data-testid="all-sizes"
            >
              {#each allSizesParts as part, idx (idx)}
                {#if part.key === "quantity"}
                  <strong>{part.text}</strong>
                {:else}
                  {part.text}
                {/if}
              {/each}
            </p>
            <p class="muted">
              {i18n.plural(i18n.m.work.transfer.newLabelsNote, sizes.length)}
            </p>
          {/if}
        </div>
      {/if}
    {:else}
      <p class="muted">{i18n.m.work.transfer.chooseTrayHint}</p>
      {@render count(moving[0], 0)}
    {/if}
    {#if counting}
      <div
        class="stack remaining"
        id={`${id}-left`}
        role="group"
        aria-labelledby={`${id}-left-question`}
        aria-describedby={missingTrayAnswer ? `${id}-left-hint` : undefined}
      >
        <p class="size-question" id={`${id}-left-question`}>
          {i18n.m.work.transfer.anyLeftQuestion}
        </p>
        <div class="segmented left-in-tray">
          <button
            type="button"
            aria-pressed={answer === "none"}
            onclick={() => (answer = "none")}
          >
            {i18n.m.work.transfer.noneLeft}
          </button>
          <button
            type="button"
            aria-pressed={answer === "some-uncounted"}
            onclick={() => (answer = "some-uncounted")}
          >
            {i18n.m.work.transfer.leaveUncounted}
          </button>
          <button
            type="button"
            aria-pressed={answer === "some-rough"}
            onclick={() => (answer = "some-rough")}
          >
            {i18n.m.work.transfer.roughlyHowMany}
          </button>
        </div>
        {#if missingTrayAnswer}
          <p class="size-warning" role="alert" id={`${id}-left-hint`}>
            {i18n.m.work.transfer.missingLeftAnswer}
          </p>
        {:else if leftRough}
          <p>{i18n.m.work.transfer.roughlyHowManyLeft}</p>
          <Stepper
            bind:value={leftCount}
            bind:invalidEntry={leftEntry}
            presets={[5, 10, 20]}
          />
        {/if}
      </div>
    {/if}
    {#if problem}<p
        class="problem"
        id={`${id}-failure`}
        tabindex="-1"
        role="alert"
      >
        {problem}
      </p>{/if}
    <FormFooter
      primaryLabel={i18n.m.common.done}
      saving={busy}
      onPrimary={record}
      cancelLabel={i18n.m.common.cancel}
      cancelDisabled={busy}
      {onCancel}
      narrow={brief}
      status={kind === "Tray"
        ? i18n.m.work.transfer.nothingRecordedUntilDone
        : ""}
    />
  </div>
</ActionFrame>

<style>
  .destination,
  .questions,
  .sizes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1rem;
    align-items: start;
  }
  .destination {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    max-width: 64rem;
  }
  .count,
  .remaining {
    max-width: 32rem;
    min-width: 0;
  }
  .size {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.8rem;
    min-width: 0;
    padding: 0.8rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }
  .size.brief {
    max-width: 32rem;
  }
  .size.line {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    max-width: 32rem;
  }
  .line-words {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
  .size.line button {
    width: auto;
    min-height: 2.75rem;
  }
  .size.open {
    border-color: var(--accent);
  }
  .size:only-child:not(.open) {
    max-width: 32rem;
  }
  /* Leave a column for the summary and give the open size room for both questions. */
  @container page (min-width: 61rem) {
    .sizes:has(.open:not(:only-child)) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .size.open:not(:only-child) {
      grid-column: span 2;
    }
  }
  .size-top,
  .size-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .size-top h2 {
    margin: 0 auto 0 0;
    font-size: 1.1rem;
  }
  .size-top button {
    width: auto;
    min-height: 2.75rem;
    padding-inline: 0.7rem;
  }
  .size-actions button {
    flex: 1 1 14rem;
  }
  @media (min-width: 640px) {
    .size-actions button,
    .transfer > button {
      flex: none;
      align-self: start;
      min-width: 9rem;
    }
  }
  .size-words {
    display: grid;
    gap: 0.3rem;
    font-variant-numeric: tabular-nums;
  }
  .size-question {
    font-weight: 600;
  }
  .count :global(.stepper .row) {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .count :global(.stepper .row button) {
    flex: 1 1 auto;
    min-width: 3rem;
    width: auto;
    padding-inline: 0.4rem;
  }
  .count :global(.stepper-buttons button) {
    padding-inline: 0.25rem;
  }
  .all-sizes strong {
    font-size: 2rem;
    line-height: 1.1;
    vertical-align: middle;
    margin-right: 0.3rem;
  }
  .all-sizes.over,
  .size-warning {
    color: var(--warning);
    font-weight: 600;
  }
  .transfer :global([tabindex="-1"]:focus) {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
</style>
