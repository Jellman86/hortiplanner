<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { nextPotSize, quantityPresets } from "../../lib/tray";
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
  import { layoutForRequest } from "../../lib/trayLayout";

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
    onDone: (message: string, eventId: string, newLabel?: string) => void;
    onCancel: () => void;
  } = $props();

  let chosen = $state<string | null>(null);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let potSizeId = $state("");
  let kind = $state<Schemas["ContainerKind"]>("PotGroup");
  let trays = $state(1);
  let traysChosen = $state(false);
  let moduleTrays = $state(false);
  let customCellSize = $state<string | null>(null);
  let cellsPerTray = $state<number | null>(null);
  let layoutComplete = $state(true);
  let problem = $state("");
  let busy = $state(false);

  const verb = $derived(type === "PottedOn" ? "Potted on" : "Pricked out");
  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );

  // From a tray nobody counted, or only roughly, the count is made here: how many taken and how many left.
  const counting = $derived(line.notCounted || !!line.rough);
  // Usually the whole lot moves on, into the next size up. From a rough guess, start from the guess.
  let quantity = $derived(line.notCounted ? 1 : Number(line.quantity));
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

  let pending: WorkRequest | null = null;
  async function record() {
    busy = true;
    pending = retainIdentity(
      work.transfer(
        container.id,
        {
          type,
          batchId: line.batchId,
          quantity,
          containerKind: kind,
          potSizeId: potSizeId || null,
          locationId: null,
          leftInTray: counting ? left : null,
          leftRough,
          keepUncounted,
          countEventId: counting ? countEventId : null,
          ...layoutForRequest(kind, trays, cellsPerTray),
        },
        when,
      ),
      pending,
    );
    const outcome = await submit(pending);
    busy = false;

    if (outcome.kind === "stored") {
      onDone(
        `${verb} ${quantity} ${plantName(line.commonName, line.variety)}. New label: ${outcome.labelCode}.${countedSinceNote(outcome)}`,
        outcome.eventId,
        outcome.labelCode,
      );
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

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
          How many did you {type === "PottedOn" ? "pot on" : "prick out"}? {line.rough
            ? `There were about ${line.quantity} here, and those taken are now counted.`
            : "Count those you moved as you go."}
        </p>
        <Stepper bind:value={quantity} presets={[24, 40, 60, 84]} />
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
        <Stepper
          bind:value={quantity}
          max={Number(line.quantity)}
          presets={quantityPresets(Number(line.quantity))}
        />
      {/if}
    </div>
    <div class="stack">
      {#if potSizesUnavailable}
        <p class="problem">
          Potting on needs a connection, to make the new label. Try again when
          you have signal.
        </p>
      {/if}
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
        <select bind:value={kind}>
          <option value="PotGroup">Group of pots</option>
          <option value="Tray">Tray</option>
          <option value="BenchLot">Bench lot</option>
          <option value="GardenBed">Garden bed</option>
        </select>
      </label>
      {#if kind === "Tray"}
        <TrayLayoutPicker
          bind:trays
          bind:traysChosen
          bind:modules={moduleTrays}
          bind:customCellSize
          bind:cellsPerTray
          bind:complete={layoutComplete}
          plants={quantity}
        />
      {/if}
      {#if missingTrayAnswer}
        <p class="muted">Say whether any are left in the tray.</p>
      {/if}
      <button
        disabled={busy ||
          potSizesUnavailable ||
          missingTrayAnswer ||
          (kind === "Tray" && !layoutComplete)}
        onclick={record}>Done</button
      >
    </div>
  </div>
</ActionFrame>
