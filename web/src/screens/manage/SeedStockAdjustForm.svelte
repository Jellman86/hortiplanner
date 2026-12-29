<script lang="ts">
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { formatSeedAmount, seedUnitLabel } from "../../lib/seedStock";
  import { attempt, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";

  let {
    stockId,
    unit,
    remainingAmount,
    busy = $bindable(false),
    onSaved,
    onCancel,
  }: {
    stockId: string;
    unit: Schemas["SeedStockUnit"];
    remainingAmount: number;
    busy?: boolean;
    onSaved: (message: string) => Promise<void>;
    onCancel: () => void;
  } = $props();

  type AdjustReasonKey = "extra" | "recount" | "spilt" | "other";

  let direction = $state<"add" | "remove">("add");
  let amountText = $state("1");
  let reason = $state<AdjustReasonKey>("extra");
  let customNote = $state("");
  let problem = $state("");
  let confirmingClose = $state<"Finish" | "Discard" | null>(null);

  // Stored adjustment reasons stay in canonical English so database notes never depend on UI language.
  const storedReasonNotes: Record<AdjustReasonKey, string> = {
    extra: "Extra packet found",
    recount: "Recount correction",
    spilt: "Spilt or damaged seed",
    other: "Stock count adjustment",
  };
  const presetReasonKeys: AdjustReasonKey[] = [
    "extra",
    "recount",
    "spilt",
    "other",
  ];

  const parsedDelta = $derived.by(() => {
    const n = Number(String(amountText ?? "").trim());
    if (!Number.isFinite(n) || n <= 0) return null;
    const rounded = Math.round(n * 1000) / 1000;
    return direction === "add" ? rounded : -rounded;
  });

  const previewRemaining = $derived(
    parsedDelta === null
      ? remainingAmount
      : Math.round((remainingAmount + parsedDelta) * 1000) / 1000,
  );

  async function submitKind(
    kind: "Adjust" | "Finish" | "Discard",
    delta: number | null,
    noteText: string | null,
    doneMessage: string,
  ) {
    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const { response, error } = await api.POST(
            "/api/seed-stock/{id}/adjust",
            {
              params: { path: { id: stockId } },
              body: {
                adjustmentId: crypto.randomUUID(),
                kind,
                amount: delta,
                note: noteText,
              },
            },
          );
          if (response.ok) {
            await onSaved(doneMessage);
            return;
          }
          const problemCode =
            error &&
            typeof error === "object" &&
            "problem" in error &&
            typeof error.problem === "string"
              ? error.problem
              : "";
          if (response.status === 409 && problemCode === "BelowZero") {
            problem = i18n.m.production.seedStock.adjust.belowZeroError;
          } else if (response.status === 409 && problemCode === "LotClosed") {
            problem = i18n.m.production.seedStock.adjust.lotClosedError;
          } else {
            problem = i18n.m.production.seedStock.adjust.saveFailed;
          }
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function saveAdjustment(event: SubmitEvent) {
    event.preventDefault();
    const a = i18n.m.production.seedStock.adjust;
    if (parsedDelta === null) {
      problem = a.positiveAmountError;
      return;
    }
    if (previewRemaining < 0) {
      problem = a.belowZeroError;
      return;
    }
    const baseNote = storedReasonNotes[reason];
    const note =
      reason === "other"
        ? customNote.trim() || baseNote
        : customNote.trim()
          ? `${baseNote}: ${customNote.trim()}`
          : baseNote;
    const msg =
      parsedDelta > 0
        ? i18n.t(a.addedNotice, { amount: formatSeedAmount(parsedDelta, unit) })
        : i18n.t(a.removedNotice, {
            amount: formatSeedAmount(Math.abs(parsedDelta), unit),
          });
    void submitKind("Adjust", parsedDelta, note, msg);
  }
</script>

<form class="stack adjust-form" onsubmit={saveAdjustment}>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <div class="row">
    <button
      type="button"
      class="secondary compact-btn"
      aria-pressed={direction === "add"}
      onclick={() => (direction = "add")}
    >
      {i18n.m.production.seedStock.adjust.addStockBtn}
    </button>
    <button
      type="button"
      class="secondary compact-btn"
      aria-pressed={direction === "remove"}
      onclick={() => (direction = "remove")}
    >
      {i18n.m.production.seedStock.adjust.takeOffBtn}
    </button>
  </div>

  <div class="adjust-grid">
    <label>
      {i18n.t(i18n.m.production.seedStock.adjust.amountUnitLabel, {
        unit: seedUnitLabel(unit, 2),
      })}
      <input
        type="text"
        inputmode="decimal"
        autocomplete="off"
        bind:value={amountText}
        required
      />
    </label>
    <label>
      {i18n.m.production.seedStock.adjust.reasonLabel}
      <select bind:value={reason}>
        {#each presetReasonKeys as key (key)}
          <option value={key}>
            {i18n.m.production.seedStock.adjust.reasons[key]}
          </option>
        {/each}
      </select>
    </label>
    <label class="adjust-full">
      {i18n.m.production.seedStock.adjust.noteOptionalLabel}
      <input
        type="text"
        maxlength="200"
        bind:value={customNote}
        placeholder={i18n.m.production.seedStock.adjust.notePlaceholder}
      />
    </label>
  </div>

  <p class="muted" style="margin: 0">
    {i18n.m.production.seedStock.adjust.newRemainingBalance}
    <strong>
      {formatSeedAmount(Math.max(0, previewRemaining), unit)}
    </strong>
    {#if previewRemaining < 0}
      {i18n.m.production.seedStock.adjust.cannotGoBelowZero}{/if}
  </p>

  {#if confirmingClose}
    <div class="adjust-close-confirm">
      <p style="margin: 0">
        {#if confirmingClose === "Finish"}
          {i18n.m.production.seedStock.adjust.confirmFinishText}
        {:else}
          {i18n.m.production.seedStock.adjust.confirmDiscardText}
        {/if}
      </p>
      <div class="row">
        <button
          type="button"
          class={confirmingClose === "Discard"
            ? "link-button danger-link compact-btn"
            : "compact-btn"}
          disabled={busy}
          onclick={() => {
            const closingKind = confirmingClose;
            confirmingClose = null;
            if (closingKind === "Finish") {
              void submitKind(
                "Finish",
                null,
                "Marked finished",
                i18n.m.production.seedStock.adjust.markedFinishedDone,
              );
            } else if (closingKind === "Discard") {
              void submitKind(
                "Discard",
                null,
                "Remaining seed discarded",
                i18n.m.production.seedStock.adjust.markedDiscardedDone,
              );
            }
          }}
        >
          {#if confirmingClose === "Finish"}
            <CheckCircle2 size={15} aria-hidden="true" />
            {i18n.m.production.seedStock.adjust.confirmFinishedBtn}
          {:else}
            <Trash2 size={15} aria-hidden="true" />
            {i18n.m.production.seedStock.adjust.confirmDiscardBtn}
          {/if}
        </button>
        <button
          type="button"
          class="secondary compact-btn"
          disabled={busy}
          onclick={() => (confirmingClose = null)}
        >
          {i18n.m.production.seedStock.adjust.keepOpen}
        </button>
      </div>
    </div>
  {/if}

  <div class="row adjust-actions">
    <button
      type="button"
      class="secondary compact-btn"
      disabled={busy}
      onclick={() => (confirmingClose = "Finish")}
    >
      <CheckCircle2 size={15} aria-hidden="true" />
      {i18n.m.production.seedStock.adjust.markLotFinished}
    </button>
    <button
      type="button"
      class="link-button danger-link compact-btn"
      disabled={busy}
      onclick={() => (confirmingClose = "Discard")}
    >
      <Trash2 size={15} aria-hidden="true" />
      {i18n.m.production.seedStock.detail.markAsDiscarded}
    </button>
  </div>

  <FormFooter
    primaryLabel={i18n.m.production.seedStock.adjust.saveAdjustment}
    primaryType="submit"
    saving={busy}
    primaryDisabled={parsedDelta === null || previewRemaining < 0}
    cancelLabel={i18n.m.common.cancel}
    cancelDisabled={busy}
    {onCancel}
  />
</form>

<style>
  .adjust-form {
    padding-top: 0.6rem;
    border-top: 1px solid var(--line);
    gap: 0.65rem;
  }

  .adjust-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.6rem;
  }

  .adjust-full {
    grid-column: 1 / -1;
  }

  .adjust-actions {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .adjust-close-confirm {
    display: grid;
    gap: 0.5rem;
    padding: 0.65rem 0.8rem;
    border-radius: calc(var(--radius) * 0.8);
    border: 1px solid var(--line);
    background: var(--surface-subtle);
  }

  .compact-btn {
    width: auto;
    min-height: 2.35rem;
    padding: 0.3rem 0.7rem;
    font-size: 0.85rem;
  }
</style>
