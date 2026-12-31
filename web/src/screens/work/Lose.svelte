<script lang="ts">
  import { formatNumber, i18n } from "../../lib/i18n";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import type { Schemas } from "../../lib/types";
  import {
    countedSinceNote,
    lossReasons,
    isRecorded,
    outcomeProblem,
    plantName,
    work,
    type WorkRequest,
  } from "../../lib/work";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import { quantityPresets } from "../../lib/tray";
  import Stepper from "./Stepper.svelte";

  let {
    container,
    when,
    workDay,
    onChangeDay,
    onOpenPlantHealth,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    /** When the work was done, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    onOpenPlantHealth?: () => void;
    onDone: (message: string, eventId: string) => void;
    onCancel: () => void;
  } = $props();

  let chosen = $state<string | null>(null);
  let quantity = $state(1);
  let invalidQuantity = $state<string | null>(null);
  // For a tray nobody has counted: all of them, or some.
  let all = $state<boolean | null>(null);
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();

  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );
  const available = $derived(Number(line.quantity));
  const availableReasons = $derived(
    container.stage && container.stage !== "Sown"
      ? lossReasons.filter((option) => option.reason !== "FailedToGerminate")
      : lossReasons,
  );

  $effect(() => {
    void line.batchId;
    invalidQuantity = null;
    if (!line.notCounted && quantity > available) {
      quantity = Math.max(1, available);
    }
  });

  async function record(reason: Schemas["LossReason"], label: string) {
    if (!line.notCounted && invalidQuantity != null) {
      return;
    }
    busy = true;
    problem = "";
    const item: WorkRequest = work.lose(
      container.id,
      {
        batchId: line.batchId,
        quantity: line.notCounted ? 0 : quantity,
        reason,
        all: line.notCounted ? all : null,
      },
      when,
    );
    const plant = plantName(line.commonName, line.variety);
    const baseDescription = line.notCounted
      ? all
        ? i18n.t(i18n.m.tray.lose.doneAll, { plant, reason: label, note: "" })
        : i18n.t(i18n.m.tray.lose.doneSome, { plant, reason: label, note: "" })
      : i18n.t(i18n.m.tray.lose.doneCount, {
          count: formatNumber(quantity, i18n.locale),
          plant,
          reason: label,
          note: "",
        });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    let outcome;

    try {
      outcome = await screenWork.record(item, description);
    } finally {
      busy = false;
    }

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onDone(`${description}${countedSinceNote(outcome)}`, outcome.eventId);
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.lose.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  <div class="action-columns">
    <div class="stack">
      <BatchChoice lines={container.contents} bind:selected={chosen} />
      {#if line.notCounted}
        <p>{i18n.m.tray.lose.uncountedPrompt}</p>
        <div class="segmented two">
          <button aria-pressed={all === true} onclick={() => (all = true)}>
            {i18n.m.tray.lose.allOfThem}
          </button>
          <button aria-pressed={all === false} onclick={() => (all = false)}>
            {i18n.m.tray.lose.someOfThem}
          </button>
        </div>
        {#if all === null}
          <p class="muted">{i18n.m.tray.lose.chooseAllOrSome}</p>
        {/if}
      {:else}
        <p>{i18n.m.tray.lose.howMany}</p>
        <Stepper
          bind:value={quantity}
          bind:invalidEntry={invalidQuantity}
          max={available}
          label={i18n.m.tray.lose.howManyLabel}
          labelHidden
          overMaxMessage={i18n.t(i18n.m.tray.lose.overMax, {
            max: formatNumber(available, i18n.locale),
          })}
          presets={quantityPresets(available)}
        />
      {/if}
    </div>
    <div class="stack">
      <p>{i18n.m.tray.lose.why}</p>
      <!-- Two to a row on a phone, so every reason and the plant health note can be seen together. -->
      <div class="lose-reasons">
        {#each availableReasons as option (option.reason)}
          <button
            class="secondary"
            disabled={busy ||
              (line.notCounted && all === null) ||
              (!line.notCounted && invalidQuantity != null)}
            onclick={() => record(option.reason, option.label)}
          >
            {option.label}
          </button>
        {/each}
      </div>
      {#if onOpenPlantHealth}
        <div class="card caution stack tight">
          <p>{i18n.m.tray.lose.plantHealthHint}</p>
          <div>
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={onOpenPlantHealth}
            >
              {i18n.m.tray.lose.openPlantHealthInstead}
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
  <FormFooter cancelLabel={i18n.m.common.cancel} {onCancel} quiet />
</ActionFrame>

<style>
  .lose-reasons {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
    gap: 0.5rem;
  }

  .lose-reasons > button {
    min-width: 0;
    padding-inline: 0.6rem;
    line-height: 1.25;
  }
</style>
