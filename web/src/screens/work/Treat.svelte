<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import {
    mergeTreatmentChoices,
    rememberedTreatmentChoices,
    rememberTreatmentChoices,
    rememberTreatmentUsed,
  } from "../../lib/offline";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import type { Schemas } from "../../lib/types";
  import { addDays, isoDay, momentOn } from "../../lib/days";
  import { isRecorded, outcomeProblem, work } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import FormFooter from "../FormFooter.svelte";
  import ActionFrame from "./ActionFrame.svelte";

  let {
    container,
    health = null,
    isOwner = false,
    when,
    workDay,
    onChangeDay,
    onDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    health?: Schemas["PlantHealthStatus"] | null;
    isOwner?: boolean;
    /** When the work was done, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    onDone: (message: string, eventId: string) => void;
    onCancel: () => void;
  } = $props();

  let product = $state("");
  let mappNumber = $state("");
  let dose = $state("");
  let area = $state("");
  let problem = $state("");
  let busy = $state(false);
  let inspectorOrdered = $state(false);
  let inspectorWho = $state("");
  let inspectorOn = $state(isoDay(new Date()));
  let inspectorNote = $state("");
  let choices = $state<Schemas["TreatmentChoices"]>(
    rememberedTreatmentChoices(),
  );
  const screenWork = useScreenWork();

  const trayStartDay = $derived(
    container.startedAt ? isoDay(new Date(container.startedAt)) : null,
  );
  const preHoldMaxDay = $derived.by(() => {
    if (!health?.onHold || !health.holdStartedAt) return null;
    const holdMs = Date.parse(health.holdStartedAt);
    if (Number.isNaN(holdMs)) return null;
    const holdDay = isoDay(new Date(holdMs));
    return Date.parse(momentOn(holdDay)) < holdMs
      ? holdDay
      : addDays(holdDay, -1);
  });
  const staffHeld = $derived(Boolean(health?.onHold) && !isOwner);
  const staffCanRecordEarlier = $derived(
    !staffHeld ||
      (preHoldMaxDay !== null &&
        (!trayStartDay || preHoldMaxDay >= trayStartDay)),
  );
  let staffDay = $state("");
  $effect(() => {
    if (staffHeld && preHoldMaxDay) {
      if (!staffDay || staffDay > preHoldMaxDay) {
        staffDay =
          workDay && workDay <= preHoldMaxDay ? workDay : preHoldMaxDay;
      }
    }
  });
  const effectiveDay = $derived(staffHeld ? staffDay || undefined : workDay);
  const effectiveWhen = $derived(
    staffHeld ? (staffDay ? momentOn(staffDay) : undefined) : when,
  );

  const datedBeforeHold = $derived.by(() => {
    if (!health?.onHold || !health.holdStartedAt || !effectiveWhen)
      return false;
    return Date.parse(effectiveWhen) < Date.parse(health.holdStartedAt);
  });
  const needsInspector = $derived(Boolean(health?.onHold) && !datedBeforeHold);
  const inspectorReady = $derived(
    !needsInspector ||
      (isOwner &&
        inspectorOrdered &&
        inspectorWho.trim().length > 0 &&
        inspectorNote.trim().length > 0 &&
        inspectorOn.length > 0),
  );
  const canRecord = $derived(
    !busy &&
      inspectorReady &&
      (!staffHeld || (staffCanRecordEarlier && datedBeforeHold)),
  );

  // What's been used before can be chosen rather than typed with wet hands.
  onMount(async () => {
    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/treatments/choices", { signal }),
      );
      if (response.ok && data) {
        choices = rememberTreatmentChoices(
          mergeTreatmentChoices(data, rememberedTreatmentChoices()),
        );
      }
    } catch {
      // Keep locally remembered treatment choices when offline.
    }
  });

  async function record(event: SubmitEvent) {
    event.preventDefault();
    if (staffHeld && (!staffCanRecordEarlier || !datedBeforeHold)) {
      problem = i18n.m.tray.treat.onlyBeforeHoldError;
      return;
    }
    if (needsInspector && !inspectorReady) {
      problem = i18n.m.tray.treat.confirmInspectorError;
      return;
    }

    busy = true;
    problem = "";
    const baseDescription = i18n.t(i18n.m.tray.treat.done, {
      code: container.labelCode,
      product,
    });
    const description = effectiveDay
      ? withRecordedDay(baseDescription, effectiveDay)
      : baseDescription;
    const inspectorInstruction = needsInspector
      ? {
          who: inspectorWho.trim(),
          instructedOn: inspectorOn,
          note: inspectorNote.trim(),
        }
      : undefined;
    const outcome = await screenWork.record(
      work.treat(
        container.id,
        {
          product,
          dose,
          area,
          ...(mappNumber.trim() ? { mappNumber: mappNumber.trim() } : {}),
          ...(inspectorInstruction ? { inspectorInstruction } : {}),
        },
        effectiveWhen,
      ),
      description,
    );
    busy = false;

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      choices = rememberTreatmentUsed({ product, dose, area });
      onDone(description, outcome.eventId);
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.treat.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  when={staffHeld ? undefined : when}
  workDay={staffHeld ? undefined : workDay}
  onChangeDay={staffHeld ? undefined : onChangeDay}
  hideBack
>
  <form class="stack" onsubmit={record}>
    {#if staffHeld}
      <div class="card notice stack">
        <p>
          {#each i18n.parts( i18n.m.tray.treat.staffHoldNotice, { lead: i18n.m.tray.move.holdLead } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        {#if staffCanRecordEarlier && preHoldMaxDay}
          <DayPicker
            bind:value={staffDay}
            label={i18n.m.tray.treat.whenAppliedLabel}
            min={trayStartDay}
            max={preHoldMaxDay}
          />
        {:else}
          <p class="muted">{i18n.m.tray.treat.heldOnStartDay}</p>
        {/if}
      </div>
    {:else if health?.onHold && datedBeforeHold}
      <p class="card done">{i18n.m.tray.treat.datedBeforeHoldOk}</p>
    {:else if needsInspector && isOwner}
      <div class="card notice stack">
        <p>
          {#each i18n.parts( i18n.m.tray.treat.ownerHoldNotice, { lead: i18n.m.tray.move.holdLead } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        {#if onChangeDay && workDay}
          <DayPicker
            bind:value={() => workDay, (next) => onChangeDay(next)}
            label={i18n.m.tray.treat.whenAppliedLabel}
            min={trayStartDay}
          />
        {/if}
        <label class="tick">
          <input type="checkbox" bind:checked={inspectorOrdered} />
          {i18n.m.tray.treat.inspectorOrderedCheckbox}
        </label>
        {#if inspectorOrdered}
          <div class="field-row">
            <label>
              {i18n.m.tray.move.inspectorNameLabel}
              <input
                bind:value={inspectorWho}
                required
                maxlength="120"
                placeholder={i18n.m.tray.move.inspectorNamePlaceholder}
              />
            </label>
            <label>
              {i18n.m.tray.move.inspectorDateLabel}
              <input
                type="date"
                bind:value={inspectorOn}
                max={isoDay(new Date())}
                required
              />
            </label>
          </div>
          <label>
            {i18n.m.tray.move.inspectorNoteLabel}
            <input
              bind:value={inspectorNote}
              required
              maxlength="500"
              placeholder={i18n.m.tray.treat.inspectorNotePlaceholder}
            />
          </label>
        {/if}
      </div>
    {/if}
    <label>
      {i18n.m.tray.treat.productLabel} <input bind:value={product} required />
    </label>
    {#if choices?.products.length}
      <div class="choice-row" aria-label={i18n.m.tray.treat.productsUsedAria}>
        {#each choices.products as choice (choice)}
          <button
            type="button"
            class="secondary"
            aria-pressed={product === choice}
            onclick={() => (product = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <label>
      {i18n.m.tray.treat.mappNumberLabel}
      <input
        bind:value={mappNumber}
        maxlength="40"
        placeholder={i18n.m.tray.treat.mappNumberPlaceholder}
      />
    </label>
    <label>
      {i18n.m.tray.treat.doseLabel} <input bind:value={dose} required />
    </label>
    {#if choices?.doses.length}
      <div class="choice-row" aria-label={i18n.m.tray.treat.dosesUsedAria}>
        {#each choices.doses as choice (choice)}
          <button
            type="button"
            class="secondary"
            aria-pressed={dose === choice}
            onclick={() => (dose = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <label>
      {i18n.m.tray.treat.areaLabel} <input bind:value={area} required />
    </label>
    {#if choices?.areas.length}
      <div class="choice-row" aria-label={i18n.m.tray.treat.areasUsedAria}>
        {#each choices.areas as choice (choice)}
          <button
            type="button"
            class="secondary"
            aria-pressed={area === choice}
            onclick={() => (area = choice)}
          >
            {choice}
          </button>
        {/each}
      </div>
    {/if}
    <p class="muted">{i18n.m.tray.treat.plantsRecordedAutomatically}</p>
    <FormFooter
      primaryType="submit"
      primaryLabel={i18n.m.common.done}
      primaryDisabled={!canRecord}
      saving={busy}
      cancelLabel={i18n.m.common.cancel}
      {onCancel}
      status={!busy && staffHeld && (!staffCanRecordEarlier || !datedBeforeHold)
        ? i18n.m.tray.treat.onlyBeforeHoldStatus
        : !busy && needsInspector && !inspectorReady
          ? i18n.m.tray.treat.inspectorPendingHint
          : ""}
    />
  </form>
</ActionFrame>
