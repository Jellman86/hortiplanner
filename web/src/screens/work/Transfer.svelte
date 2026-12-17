<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import {
    rememberPlaces,
    rememberPotSizes,
    rememberedPlaces,
    rememberedPotSizes,
  } from "../../lib/offline";
  import { recordWork } from "../../lib/queue";
  import { trayPlaces, type Place } from "../../lib/places";
  import { nextPotSize, quantityPresets } from "../../lib/tray";
  import { layoutForRequest, trayLayoutShort } from "../../lib/trayLayout";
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
  import ActionFrame from "./ActionFrame.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import Stepper from "./Stepper.svelte";
  import TrayLayoutPicker from "./TrayLayoutPicker.svelte";

  let {
    container,
    when,
    type,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    /** When the work was done, if not just now. */
    when?: string;
    type: "PottedOn" | "PrickedOut";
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

  const verb = $derived(type === "PottedOn" ? "Potted on" : "Pricked out");
  const verbing = $derived(type === "PottedOn" ? "pot on" : "prick out");
  // Over a total of several sizes, which is added up rather than asked for.
  const allTaken = $derived(
    `Plants ${type === "PottedOn" ? "potted on" : "pricked out"} altogether`,
  );
  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );

  // From a tray nobody counted, or only roughly, the count is made here: how many taken and how many left.
  const counting = $derived(line.notCounted || !!line.rough);
  // Usually the whole lot moves on, into the next size up. From a rough guess, start from the guess.
  const usual = $derived(line.notCounted ? 1 : Number(line.quantity));
  // Nearly always one size of tray. With more, each has its own count and label, and one is open at a time.
  let sizes = $state<TraySize[]>([
    newTraySize({ quantity: untrack(() => usual) }),
  ]);
  let filling = $state(0);
  const severalSizes = $derived(sizes.length > 1);
  const quantity = $derived(plantsIn(sizes));
  // Keep the last size even when it is closed, so Add can still split its full trays.
  let editing = $state(true);
  const limit = $derived(counting ? 1_000_000 : Number(line.quantity));
  const tooMany = $derived(Math.max(0, quantity - limit));
  const tooManyWords = $derived(
    counting
      ? "You can move up to 1,000,000 plants at a time. Check the counts."
      : `That's ${tooMany} more than the ${line.quantity} here. Take some plants off one of the tray sizes.`,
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
      sizes = [newTraySize({ quantity: start })];
      editing = true;
      answer = null;
      asked = false;
      leftCount = 10;
      leftEntry = null;
      filling = 0;
    });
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
  let loading = $state(true);

  // Pricking out usually goes into a tray of modules; potting on into a group of pots.
  // svelte-ignore state_referenced_locally
  kind = type === "PrickedOut" ? "Tray" : "PotGroup";

  onMount(() => {
    void loadPots();
    void loadPlaces();
  });

  async function loadPlaces() {
    let all: Place[];
    try {
      const { data } = await api.GET("/api/locations");
      if (Array.isArray(data)) {
        rememberPlaces(data);
        all = data;
      } else {
        all = rememberedPlaces() as Place[];
      }
    } catch {
      all = rememberedPlaces() as Place[];
    }
    places = trayPlaces(all);
    chosenLocationId =
      container.locationId &&
      places.some((place) => place.id === container.locationId)
        ? container.locationId
        : "";
  }

  async function loadPots() {
    loading = true;
    potSizesUnavailable = false;
    try {
      const { data } = await api.GET("/api/pot-sizes");
      if (Array.isArray(data)) {
        rememberPotSizes(data);
        potSizes = data;
        potSizeId = nextPotSize(potSizes, container.potSizeId);
        return;
      }
      const saved = rememberedPotSizes();
      if (saved.length > 0) {
        potSizes = saved;
        potSizeId = nextPotSize(potSizes, container.potSizeId);
        return;
      }
      potSizesUnavailable = true;
    } catch {
      const saved = rememberedPotSizes();
      if (saved.length > 0) {
        potSizes = saved;
        potSizeId = nextPotSize(potSizes, container.potSizeId);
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
    return rest > 0 ? [{ label: `The rest (${rest})`, value: rest }] : [];
  }

  async function focus(part: string) {
    await tick();
    const target = document.getElementById(`${id}-${part}`);
    const field =
      target?.querySelector<HTMLElement>('input[aria-invalid="true"]') ??
      target;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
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
    void focus(
      size.invalidEntry != null || size.quantity < 1 || tooMany
        ? `count-${index}`
        : "layout",
    );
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
    if (kind === "Tray" && !severalSizes) editing = true;
  }

  let pending: WorkRequest | null = null;
  async function record() {
    if (busy) return;
    asked = true;
    if (loading || potSizesUnavailable) {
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
          potSizeId: potSizeId || null,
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
    const outcome = await recordWork(pending);

    if (isRecorded(outcome)) {
      const plants = plantName(line.commonName, line.variety);
      const message = `${verb} ${plantsIn(moving)} ${plants}`;

      if (outcome.kind === "stored") {
        const labels = [
          outcome.labelCode ?? "",
          ...(outcome.otherSizes ?? []).map((size) => size.labelCode),
        ];
        onDone(
          others.length > 0
            ? `${message} into ${sizes.length} tray sizes.${countedSinceNote(outcome)}`
            : `${message}. New label: ${outcome.labelCode}.${countedSinceNote(outcome)}`,
          outcome.eventId,
          outcome.labelCode,
          others.length > 0
            ? sizes.map((size, index) => ({
                eventId: index === 0 ? outcome.eventId : size.eventId,
                labelCode: labels[index] ?? "",
                words: `${size.quantity} ${size.quantity === 1 ? "plant" : "plants"} in ${traySizeWords(size).trays.replace(/^Half/, "half")}`,
              }))
            : undefined,
        );
      } else {
        onDone(
          others.length > 0
            ? `${message} into ${sizes.length} tray sizes. The new labels will be ready once this sends.`
            : `${message}. Its new label will be ready once this sends.`,
          outcome.eventId,
        );
      }
    } else {
      busy = false;
      problem = outcomeProblem(outcome, pending.url);
      void focus("failure");
    }
  }
</script>

{#snippet addButton()}
  {#if sizes.length < mostTraySizes}
    <button type="button" class="secondary" id={`${id}-add`} onclick={addSize}>
      <Plus size={18} aria-hidden="true" /> Add another tray size
    </button>
  {:else}
    <p>You can use up to six tray sizes at a time.</p>
  {/if}
{/snippet}

{#snippet count(size: TraySize, index: number)}
  {@const multiple = kind === "Tray" && severalSizes}
  {@const warning =
    size.invalidEntry != null
      ? null
      : size.quantity < 1
        ? !counting && presetsFor(index).length === 0
          ? "Every plant already has a tray. Take some off another size first."
          : "Say how many plants go into these trays."
        : multiple && tooMany
          ? tooManyWords
          : null}
  <div
    class="stack count"
    role="group"
    tabindex="-1"
    id={kind === "Tray" ? `${id}-count-${index}` : `${id}-count`}
    aria-labelledby={`${id}-plants`}
    aria-describedby={warning ? `${id}-warning` : undefined}
  >
    <p id={`${id}-plants`} class="size-question">
      {multiple
        ? "How many plants go into these?"
        : `How many did you ${verbing}?`}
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

<ActionFrame
  title={type === "PottedOn" ? "Pot on" : "Prick out"}
  problem=""
  {onCancel}
  {container}
>
  <div class="transfer stack" inert={busy} aria-busy={busy}>
    <BatchChoice lines={container.contents} bind:selected={chosen} />
    {#if loading || potSizesUnavailable}
      <div id={`${id}-connection`} tabindex="-1" class="stack" role="alert">
        {#if loading}
          <p>We're getting the pot sizes.</p>
        {:else}
          <p class="problem">
            We couldn't get the pot sizes. Check your connection and try again.
          </p>
          <button type="button" class="secondary" onclick={loadPots}>
            Try again
          </button>
        {/if}
      </div>
    {/if}
    <div class="destination">
      <label>
        Going into
        <select value={kind} onchange={kindChanged}>
          <option value="PotGroup">Group of pots</option>
          <option value="Tray">Tray</option>
          <option value="BenchLot">Bench lot</option>
          <option value="GardenBed">Garden bed</option>
        </select>
      </label>
      <label>
        New pot size
        <select bind:value={potSizeId}>
          {#each potSizes as size (size.id)}
            <option value={size.id}>{size.name}</option>
          {/each}
        </select>
      </label>
      <label>
        Place
        <select bind:value={chosenLocationId}>
          <option value="">
            {container.locationName
              ? `Keep current place (${container.locationName})`
              : "Same as current tray"}
          </option>
          {#each places as place (place.id)}
            <option value={place.id}>{place.label}</option>
          {/each}
        </select>
      </label>
    </div>
    {#if counting}
      <p>
        {line.rough
          ? `There were about ${line.quantity} here. Count the plants you moved.`
          : "Count the plants you moved as you go."}
      </p>
    {/if}
    {#if kind === "Tray"}
      <div class="sizes" role="group" aria-label="Tray sizes">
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
                Tray size {index + 1}
              </h2>
              {#if !open}
                <button
                  type="button"
                  class="secondary"
                  aria-label="Change tray size {index + 1}"
                  onclick={() => openSize(index)}
                >
                  <Pencil size={16} aria-hidden="true" /> Change
                </button>
              {/if}
              {#if severalSizes}
                <button
                  type="button"
                  class="secondary"
                  aria-label="Remove tray size {index + 1}"
                  onclick={() => removeSize(index)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Remove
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
                  <Check size={16} aria-hidden="true" /> Save this tray size
                </button>
                {@render addButton()}
              </div>
            {:else}
              <div class="size-words" id={`${id}-summary-${index}`}>
                {#if size.invalidEntry == null}
                  <strong>
                    {size.quantity}
                    {size.quantity === 1 ? "plant" : "plants"}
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
      <p class="muted">Nothing is recorded until you press Done.</p>
      {#if severalSizes}
        <div class="stack" aria-live="polite" aria-atomic="true">
          {#if sizes.some((size) => size.invalidEntry != null)}
            <p class="size-warning">
              Check the number of plants in each size before you continue.
            </p>
          {:else}
            <p>{allTaken}</p>
            <p
              class="all-sizes"
              class:over={tooMany > 0}
              data-testid="all-sizes"
            >
              <strong>{quantity}</strong> in {sizes.length} tray sizes{#if tooMany},
                which is {tooMany} too many{:else if !counting}{quantity ===
                limit
                  ? ", with none left here"
                  : `, leaving ${limit - quantity} here`}{/if}
            </p>
            <p class="muted">
              You'll get {sizes.length} new labels, one for each tray size.
            </p>
          {/if}
        </div>
      {/if}
    {:else}
      <p class="muted">
        If you're using seed or module trays, choose Tray under Going into.
      </p>
      {@render count(moving[0], 0)}
    {/if}
    {#if counting}
      <div
        class="stack remaining"
        id={`${id}-left`}
        tabindex="-1"
        role="group"
        aria-labelledby={`${id}-left-question`}
        aria-describedby={missingTrayAnswer ? `${id}-left-hint` : undefined}
      >
        <p class="size-question" id={`${id}-left-question`}>
          Any left in the tray?
        </p>
        <div class="segmented left-in-tray">
          <button
            type="button"
            aria-pressed={answer === "none"}
            onclick={() => (answer = "none")}
          >
            None left
          </button>
          <button
            type="button"
            aria-pressed={answer === "some-uncounted"}
            onclick={() => (answer = "some-uncounted")}
          >
            Leave uncounted
          </button>
          <button
            type="button"
            aria-pressed={answer === "some-rough"}
            onclick={() => (answer = "some-rough")}
          >
            Roughly how many
          </button>
        </div>
        {#if missingTrayAnswer}
          <p class="size-warning" role="alert" id={`${id}-left-hint`}>
            Choose one of these to say what is left in the tray, then press Done
            again.
          </p>
        {:else if leftRough}
          <p>Roughly how many are left?</p>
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
    <button disabled={busy} onclick={record}>Done</button>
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
  .count :global(.stepper-buttons) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
