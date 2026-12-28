<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import type { Schemas } from "../../lib/types";
  import { isRecorded, outcomeProblem, plantName, work } from "../../lib/work";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import Stepper from "./Stepper.svelte";

  // Germinated, on a tray nobody has counted: a count or best estimate now is welcome, but never needed.
  let {
    container,
    when,
    workDay,
    onChangeDay,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    /** When the work was done, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    onDone: (message: string, eventId: string) => void;
    onCancel: () => void;
  } = $props();

  const line = $derived(
    container.contents.find((item) => item.notCounted) ?? container.contents[0],
  );
  const name = $derived(plantName(line.commonName, line.variety));

  // Starts empty: whatever is entered becomes the number in the tray.
  let up = $state(0);
  let invalidUp = $state<string | null>(null);
  // Most people guess as seedlings come up; a guess is kept as one, so pricking out still counts them.
  let rough = $state(true);
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();
  // Seed sown by weight: what earlier sowings of this plant gave per gram, offered to tap rather than filled in.
  let guess = $state<Schemas["SeedlingGuess"] | null>(null);

  onMount(async () => {
    try {
      guess =
        (
          await withTimeout(lookupTimeoutMs, (signal) =>
            api.GET("/api/batches/{id}/seedling-guess", {
              params: { path: { id: line.batchId } },
              signal,
            }),
          )
        ).data ?? null;
    } catch {
      // No signal: no guess, and nothing else is lost.
    }
  });

  async function record(withCount: boolean) {
    if (withCount && invalidUp != null) {
      return;
    }
    busy = true;
    problem = "";

    const baseDescription = withCount
      ? i18n.t(
          rough
            ? i18n.m.tray.germinate.doneWithRoughCount
            : i18n.m.tray.germinate.doneWithCount,
          {
            code: container.labelCode,
            count: formatNumber(up, i18n.locale),
            plant: name,
          },
        )
      : i18n.t(i18n.m.tray.germinate.doneWithoutCount, {
          code: container.labelCode,
        });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    // One request keeps germination and its optional count together, including Undo and offline capture.
    const germinated = await screenWork.record(
      work.germinated(
        container.id,
        when,
        withCount
          ? {
              countEventId: crypto.randomUUID(),
              batchId: line.batchId,
              counted: up,
              rough,
            }
          : {},
      ),
      description,
    );
    busy = false;

    if (!screenWork.isOpen()) {
      return;
    }

    if (!isRecorded(germinated)) {
      problem = outcomeProblem(germinated);
      return;
    }

    onDone(description, germinated.eventId);
  }
</script>

<ActionFrame
  title={i18n.m.tray.germinate.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  <p>
    {i18n.m.tray.germinate.prompt}
  </p>
  <Stepper
    bind:value={up}
    bind:invalidEntry={invalidUp}
    min={0}
    presets={[20, 50, 100, 200]}
  />
  {#if guess?.forThisBatch != null && Number(guess.forThisBatch) > 0}
    <button
      class="secondary"
      onclick={() => {
        up = Number(guess!.forThisBatch);
        invalidUp = null;
        rough = true;
      }}
    >
      {i18n.t(i18n.m.tray.germinate.useGuess, {
        estimate: formatNumber(Number(guess.forThisBatch), i18n.locale),
        perGram: formatNumber(Number(guess.perGram), i18n.locale),
      })}
    </button>
  {/if}
  <label class="tick">
    <input type="checkbox" bind:checked={rough} />
    {i18n.m.tray.germinate.roughCheckbox}
  </label>
  <FormFooter
    primaryLabel={i18n.m.tray.germinate.saveNumber}
    saving={busy}
    primaryDisabled={invalidUp != null || up < 1}
    onPrimary={() => record(true)}
    secondaryLabel={i18n.m.tray.germinate.notSureYet}
    secondaryDisabled={busy}
    onSecondary={() => record(false)}
    cancelLabel={i18n.m.common.cancel}
    {onCancel}
  />
</ActionFrame>
