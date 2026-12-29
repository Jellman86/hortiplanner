<script lang="ts">
  import { formatNumber, i18n } from "../../lib/i18n";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { measured, seedOnly } from "../../lib/sowing";
  import type { Schemas } from "../../lib/types";
  import { isRecorded, outcomeProblem, plantName, work } from "../../lib/work";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import Stepper from "./Stepper.svelte";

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

  let chosen = $state<string | null>(null);
  let invalidCount = $state<string | null>(null);
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();

  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );

  // Nobody has counted an uncounted tray, so there's no number to start from.
  let counted = $derived(line.notCounted ? 0 : Number(line.quantity));

  $effect(() => {
    void line.batchId;
    invalidCount = null;
  });

  async function record() {
    if (invalidCount != null) {
      return;
    }
    busy = true;
    const baseDescription = i18n.t(i18n.m.tray.count.done, {
      count: formatNumber(counted, i18n.locale),
      plant: plantName(line.commonName, line.variety),
    });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    const outcome = await screenWork.record(
      work.count(
        container.id,
        { batchId: line.batchId, counted, rough: false },
        when,
      ),
      description,
    );
    busy = false;

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onDone(description, outcome.eventId);
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.count.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  <BatchChoice lines={container.contents} bind:selected={chosen} />
  {#if line.notCounted}
    <p>
      {measured(line.sown)
        ? i18n.t(i18n.m.tray.count.uncountedMeasured, {
            measure: seedOnly(line.sown),
          })
        : i18n.m.tray.count.uncountedUnknown}
    </p>
  {:else}
    <p>{i18n.m.tray.count.howMany}</p>
  {/if}
  <Stepper bind:value={counted} bind:invalidEntry={invalidCount} min={0} />
  {#if line.notCounted && counted < 1 && invalidCount == null}
    <p class="muted">
      {i18n.m.tray.count.enterHowManyHint}
    </p>
  {/if}
  <FormFooter
    primaryLabel={i18n.m.common.done}
    saving={busy}
    primaryDisabled={busy ||
      invalidCount != null ||
      (line.notCounted && counted < 1)}
    onPrimary={record}
    cancelLabel={i18n.m.common.cancel}
    {onCancel}
  />
</ActionFrame>
