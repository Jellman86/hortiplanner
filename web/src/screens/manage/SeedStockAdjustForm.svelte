<script lang="ts">
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { api } from "../../api/client";
  import { formatSeedAmount, seedUnitLabel } from "../../lib/seedStock";
  import { attempt, type Schemas } from "../../lib/types";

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

  let direction = $state<"add" | "remove">("add");
  let amountText = $state("1");
  let reason = $state("Extra packet found");
  let customNote = $state("");
  let problem = $state("");
  let confirmingClose = $state<"Finish" | "Discard" | null>(null);

  const presetReasons = [
    "Extra packet found",
    "Recount correction",
    "Spilt or damaged seed",
    "Other reason",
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
            problem =
              "That reduction is more than the remaining stock left on this seed lot.";
          } else if (response.status === 409 && problemCode === "LotClosed") {
            problem =
              "Finished or discarded seed stock cannot be adjusted further.";
          } else {
            problem =
              "Could not save that adjustment. Check the amount and try again.";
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
    if (parsedDelta === null) {
      problem = "Please enter a positive amount to adjust.";
      return;
    }
    if (previewRemaining < 0) {
      problem =
        "That reduction is more than the remaining stock left on this seed lot.";
      return;
    }
    const note =
      reason === "Other reason"
        ? customNote.trim() || "Stock count adjustment"
        : customNote.trim()
          ? `${reason}: ${customNote.trim()}`
          : reason;
    const msg =
      parsedDelta > 0
        ? `Added ${formatSeedAmount(parsedDelta, unit)} to seed stock.`
        : `Removed ${formatSeedAmount(Math.abs(parsedDelta), unit)} from seed stock.`;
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
      Add stock (+)
    </button>
    <button
      type="button"
      class="secondary compact-btn"
      aria-pressed={direction === "remove"}
      onclick={() => (direction = "remove")}
    >
      Take off (-)
    </button>
  </div>

  <div class="adjust-grid">
    <label>
      Amount ({seedUnitLabel(unit, 2)})
      <input
        type="text"
        inputmode="decimal"
        autocomplete="off"
        bind:value={amountText}
        required
      />
    </label>
    <label>
      Reason
      <select bind:value={reason}>
        {#each presetReasons as option (option)}
          <option value={option}>{option}</option>
        {/each}
      </select>
    </label>
    <label class="adjust-full">
      Note (optional)
      <input
        type="text"
        maxlength="200"
        bind:value={customNote}
        placeholder="Any extra context for this change"
      />
    </label>
  </div>

  <p class="muted" style="margin: 0">
    New remaining balance:
    <strong>
      {formatSeedAmount(Math.max(0, previewRemaining), unit)}
    </strong>{#if previewRemaining < 0}
      (cannot go below 0){/if}
  </p>

  {#if confirmingClose}
    <div class="adjust-close-confirm">
      <p style="margin: 0">
        {#if confirmingClose === "Finish"}
          Mark this seed lot as finished? This closes the lot and cannot be
          undone.
        {:else}
          Mark the remaining seed as discarded? This closes the lot and cannot
          be undone.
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
                "Seed lot marked finished.",
              );
            } else if (closingKind === "Discard") {
              void submitKind(
                "Discard",
                null,
                "Remaining seed discarded",
                "Remaining seed discarded.",
              );
            }
          }}
        >
          {#if confirmingClose === "Finish"}
            <CheckCircle2 size={15} aria-hidden="true" />
            Confirm finished
          {:else}
            <Trash2 size={15} aria-hidden="true" />
            Confirm discard
          {/if}
        </button>
        <button
          type="button"
          class="secondary compact-btn"
          disabled={busy}
          onclick={() => (confirmingClose = null)}
        >
          Keep open
        </button>
      </div>
    </div>
  {/if}

  <div class="row adjust-actions">
    <button
      type="submit"
      class="compact-btn"
      disabled={busy || parsedDelta === null || previewRemaining < 0}
    >
      <ArrowUpDown size={15} aria-hidden="true" />
      Save adjustment
    </button>
    <button
      type="button"
      class="secondary compact-btn"
      disabled={busy}
      onclick={() => (confirmingClose = "Finish")}
    >
      <CheckCircle2 size={15} aria-hidden="true" />
      Mark lot finished
    </button>
    <button
      type="button"
      class="link-button danger-link compact-btn"
      disabled={busy}
      onclick={() => (confirmingClose = "Discard")}
    >
      <Trash2 size={15} aria-hidden="true" />
      Mark as discarded
    </button>
    <button
      type="button"
      class="secondary compact-btn"
      disabled={busy}
      onclick={onCancel}
    >
      Cancel
    </button>
  </div>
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
