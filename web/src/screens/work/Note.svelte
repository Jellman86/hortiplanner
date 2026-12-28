<script lang="ts">
  import { i18n } from "../../lib/i18n";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import type { Schemas } from "../../lib/types";
  import { isRecorded, outcomeProblem, work } from "../../lib/work";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";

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

  let note = $state("");
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();

  async function record(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    problem = "";
    const baseDescription = i18n.t(i18n.m.tray.note.done, {
      code: container.labelCode,
    });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    const outcome = await screenWork.record(
      work.note(container.id, { note }, when),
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
  title={i18n.m.tray.note.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack
>
  <form class="stack" onsubmit={record}>
    <label>
      {i18n.m.tray.note.fieldLabel} <input bind:value={note} required />
    </label>
    <p class="muted">
      {i18n.m.tray.note.privacyHint}
    </p>
    <FormFooter
      primaryType="submit"
      primaryLabel={i18n.m.common.done}
      saving={busy}
      cancelLabel={i18n.m.common.cancel}
      {onCancel}
    />
  </form>
</ActionFrame>
