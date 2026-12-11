<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { nextPotSize, quantityPresets } from "../../lib/tray";
  import { layoutForRequest } from "../../lib/trayLayout";
  import {
    missingFromSize,
    mostTraySizes,
    newTraySize,
    plantsIn,
    traySizeWords,
    withAnotherSize,
    type TraySize,
  } from "../../lib/traySizes";
  import type { Schemas } from "../../lib/types";
  import {
    countedSinceNote,
    outcomeProblem,
    plantName,
    submit,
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
      otherSizes?: { eventId: string; labelCode: string }[],
    ) => void;
    onCancel: () => void;
  } = $props();

  const id = $props.id();
  let chosen = $state<string | null>(null);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let potSizeId = $state("");
  let kind = $state<Schemas["ContainerKind"]>("PotGroup");
  let problem = $state("");
  let busy = $state(false);

  const verb = $derived(type === "PottedOn" ? "Potted on" : "Pricked out");
  const verbing = $derived(type === "PottedOn" ? "pot on" : "prick out");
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
  const tooMany = $derived(
    counting ? 0 : Math.max(0, quantity - Number(line.quantity)),
  );
  const incomplete = $derived(
    kind === "Tray" && sizes.some((size) => missingFromSize(size) != null),
  );

  // Choosing another plant from a mixed tray starts its count again.
  $effect(() => {
    void line.batchId;
    const start = usual;
    untrack(() => {
      sizes = [{ ...sizes[0], quantity: start }];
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
  const missingTrayAnswer = $derived(counting && answer === null);
  const countEventId = crypto.randomUUID();

  let potSizesUnavailable = $state(false);

  // Pricking out usually goes into a tray of modules; potting on into a group of pots.
  // svelte-ignore state_referenced_locally
  kind = type === "PrickedOut" ? "Tray" : "PotGroup";

  onMount(async () => {
    try {
      potSizes = (await api.GET("/api/pot-sizes")).data ?? [];
      potSizeId = nextPotSize(potSizes, container.potSizeId);
    } catch {
      potSizesUnavailable = true;
    }
  });

  /** What this size could still take: the plants with no tray yet, and its own. */
  function presetsFor(index: number) {
    if (counting) return [24, 40, 60, 84];
    const rest =
      Number(line.quantity) - quantity + (sizes[index]?.quantity ?? 0);
    return rest > 0 ? [{ label: `The rest (${rest})`, value: rest }] : [];
  }

  async function openSize(index: number) {
    filling = index;
    await tick();
    document.getElementById(`${id}-size-${index}`)?.focus();
  }

  function addSize() {
    sizes = withAnotherSize(
      sizes,
      filling,
      counting ? null : Number(line.quantity),
    );
    void openSize(sizes.length - 1);
  }

  async function removeSize(index: number) {
    sizes = sizes.filter((_, at) => at !== index);
    filling = Math.min(
      filling > index ? filling - 1 : filling,
      sizes.length - 1,
    );
    await tick();
    document.getElementById(`${id}-sizes`)?.focus();
  }

  // Only trays come in several sizes: anything else takes all the plants together.
  function kindChanged() {
    if (kind === "Tray" || !severalSizes) return;
    sizes = [{ ...sizes[0], quantity: Math.max(1, quantity) }];
    filling = 0;
  }

  let pending: WorkRequest | null = null;
  async function record() {
    busy = true;
    const [first, ...others] = sizes;
    pending = retainIdentity(
      work.transfer(
        container.id,
        {
          type,
          batchId: line.batchId,
          quantity: first.quantity,
          containerKind: kind,
          potSizeId: potSizeId || null,
          locationId: null,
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
    const outcome = await submit(pending);
    busy = false;

    if (outcome.kind === "stored") {
      const plants = plantName(line.commonName, line.variety);
      const labels = [
        outcome.labelCode,
        ...(outcome.otherSizes ?? []).map((size) => size.labelCode),
      ];
      const where = severalSizes
        ? `${sizes
            .map(
              (size, index) =>
                `${size.quantity} in ${labels[index]} (${traySizeWords(size).trays.replace(/^Half/, "half")})`,
            )
            .join(", ")
            .replace(/, ([^,]*)$/, " and $1")}.`
        : "";
      onDone(
        severalSizes
          ? `${verb} ${quantity} ${plants}: ${where}${countedSinceNote(outcome)}`
          : `${verb} ${quantity} ${plants}. New label: ${outcome.labelCode}.${countedSinceNote(outcome)}`,
        outcome.eventId,
        outcome.labelCode,
        outcome.otherSizes,
      );
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

{#snippet destination()}
  <label>
    New pot size
    <select bind:value={potSizeId}>
      {#each potSizes as size (size.id)}
        <option value={size.id}>{size.name}</option>
      {/each}
    </select>
  </label>
  <label>
    Going into
    <select bind:value={kind} onchange={kindChanged}>
      <option value="PotGroup">Group of pots</option>
      <option value="Tray">Tray</option>
      <option value="BenchLot">Bench lot</option>
      <option value="GardenBed">Garden bed</option>
    </select>
  </label>
{/snippet}

{#snippet allSizes()}
  <p class="all-sizes" aria-live="polite">
    <strong data-testid="quantity">{quantity}</strong>
    <span
      >in {sizes.length} tray sizes{#if !counting && tooMany === 0}{quantity ===
        Number(line.quantity)
          ? ", with none left here"
          : `, leaving ${Number(line.quantity) - quantity} here`}{/if}</span
    >
  </p>
{/snippet}

<ActionFrame
  title={type === "PottedOn" ? "Pot on" : "Prick out"}
  {problem}
  {onCancel}
  {container}
>
  <div class="action-columns">
    <div class="stack">
      <BatchChoice lines={container.contents} bind:selected={chosen} />
      {#if counting}
        <p>
          How many did you {verbing}? {line.rough
            ? `There were about ${line.quantity} here, and those taken are now counted.`
            : "Count those you moved as you go."}
        </p>
        {#if severalSizes}
          {@render allSizes()}
        {:else}
          <Stepper bind:value={sizes[0].quantity} presets={[24, 40, 60, 84]} />
        {/if}
        <p>Any left in the tray?</p>
        <div class="segmented" role="group" aria-label="Any left in the tray">
          <button
            type="button"
            aria-pressed={answer === "none"}
            onclick={() => (answer = "none")}>None left</button
          >
          <button
            type="button"
            aria-pressed={answer === "some-uncounted"}
            onclick={() => (answer = "some-uncounted")}>Leave uncounted</button
          >
          <button
            type="button"
            aria-pressed={answer === "some-rough"}
            onclick={() => (answer = "some-rough")}>Roughly how many</button
          >
        </div>
        {#if answer === "some-rough"}
          <p class="muted">Roughly how many are left?</p>
          <Stepper bind:value={leftCount} min={1} presets={[5, 10, 20]} />
        {/if}
      {:else}
        <p>How many?</p>
        {#if severalSizes}
          {@render allSizes()}
        {:else}
          <Stepper
            bind:value={sizes[0].quantity}
            max={Number(line.quantity)}
            presets={quantityPresets(Number(line.quantity))}
          />
        {/if}
      {/if}
      {#if severalSizes}{@render destination()}{/if}
    </div>
    <div class="stack">
      {#if potSizesUnavailable}
        <p class="problem">
          Potting on needs a connection, to make the new label. Try again when
          you have signal.
        </p>
      {/if}
      {#if !severalSizes}{@render destination()}{/if}
      {#if kind === "Tray"}
        {#if severalSizes}
          <div
            class="sizes"
            id={`${id}-sizes`}
            role="group"
            aria-label="Tray sizes"
            tabindex="-1"
          >
            {#each sizes as size, index (size.eventId)}
              {@const words = traySizeWords(size)}
              {#if index === filling}
                <section
                  class="size open"
                  aria-labelledby={`${id}-size-${index}`}
                >
                  <div class="size-top">
                    <h2 id={`${id}-size-${index}`} tabindex="-1">
                      Tray size {index + 1}
                    </h2>
                    <button
                      type="button"
                      class="secondary"
                      aria-label="Remove tray size {index + 1}"
                      onclick={() => removeSize(index)}>Remove</button
                    >
                  </div>
                  <p class="size-question">How many plants go into these?</p>
                  <Stepper
                    bind:value={size.quantity}
                    min={0}
                    max={counting ? undefined : Number(line.quantity)}
                    presets={presetsFor(index)}
                  />
                  <TrayLayoutPicker
                    bind:trays={size.trays}
                    bind:traysChosen={size.traysChosen}
                    bind:modules={size.modules}
                    bind:customCellSize={size.customCellSize}
                    bind:cellsPerTray={size.cellsPerTray}
                    plants={size.quantity}
                  />
                </section>
              {:else}
                <div class="size">
                  <div class="size-top">
                    <p class="size-words">
                      <strong
                        >{size.quantity}
                        {size.quantity === 1 ? "plant" : "plants"}</strong
                      >
                      <span>{words.trays}</span>
                    </p>
                    <button
                      type="button"
                      class="secondary"
                      aria-label="Change tray size {index + 1}"
                      onclick={() => openSize(index)}>Change</button
                    >
                  </div>
                  {#if words.warning}<p class="size-warning">
                      {words.warning}
                    </p>{/if}
                </div>
              {/if}
            {/each}
          </div>
        {:else}
          <TrayLayoutPicker
            bind:trays={sizes[0].trays}
            bind:traysChosen={sizes[0].traysChosen}
            bind:modules={sizes[0].modules}
            bind:customCellSize={sizes[0].customCellSize}
            bind:cellsPerTray={sizes[0].cellsPerTray}
            plants={sizes[0].quantity}
          />
        {/if}
        {#if sizes.length < mostTraySizes}
          <button
            type="button"
            class="secondary add-size"
            disabled={incomplete}
            onclick={addSize}
            ><Plus size={18} aria-hidden="true" /> Add another tray size</button
          >
        {/if}
      {/if}
      {#if missingTrayAnswer}
        <p class="muted">Say whether any are left in the tray.</p>
      {/if}
      <div class="sizes-summary" aria-live="polite">
        {#if severalSizes && tooMany > 0}
          <p class="size-warning">
            That's {tooMany} more than the {line.quantity} here. Take some off one
            of the sizes.
          </p>
        {:else if severalSizes && !incomplete}
          <p class="muted">
            You'll get {sizes.length} new labels, one for each tray size.
          </p>
        {/if}
      </div>
      <button
        disabled={busy ||
          potSizesUnavailable ||
          missingTrayAnswer ||
          tooMany > 0 ||
          incomplete}
        onclick={record}>Done</button
      >
    </div>
  </div>
</ActionFrame>

<style>
  .all-sizes {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 0.75rem;
    margin: 0;
  }

  .all-sizes strong {
    font-size: 2.4rem;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  .sizes {
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }

  .sizes:focus,
  .size h2:focus {
    outline: none;
  }

  .size {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.6rem;
    min-width: 0;
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }

  .size.open {
    border-color: var(--accent);
  }

  .size-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
  }

  .size h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  /* Four across still fit inside the card on the narrowest phones. */
  .size :global(.stepper-buttons) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .size :global(.stepper-buttons button) {
    padding-inline: 0.25rem;
  }

  .size-question {
    margin: 0;
    font-weight: 600;
  }

  .size-words {
    display: grid;
    min-width: 0;
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  .size-top button {
    flex: none;
    width: auto;
    min-height: 2.75rem;
    padding-inline: 0.8rem;
  }

  .size-warning {
    margin: 0;
    color: var(--warning);
    font-weight: 600;
  }

  .sizes-summary p {
    margin: 0;
  }
</style>
