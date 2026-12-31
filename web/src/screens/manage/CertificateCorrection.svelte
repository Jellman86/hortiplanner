<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { isoDay } from "../../lib/days";
  import { certificateProblem } from "../../lib/passports";
  import { attempt } from "../../lib/types";
  import DayPicker from "../DayPicker.svelte";

  // A phytosanitary certificate already kept for a batch or a seed packet, put right or taken off. The register
  // keeps the old one with the reason.
  let {
    number,
    date,
    batchId = null,
    seedStockId = null,
    onSaved,
  }: {
    number: string;
    date: string | null;
    batchId?: string | null;
    seedStockId?: string | null;
    onSaved: () => void | Promise<void>;
  } = $props();

  let open = $state(false);
  let newNumber = $state("");
  let newDate = $state("");
  let reason = $state("");
  let problem = $state("");
  let busy = $state(false);

  const copy = $derived(i18n.m.compliance.passports.certificate);
  const same = $derived(newNumber.trim() === number && newDate === date);

  function start() {
    newNumber = number;
    newDate = date ?? isoDay(new Date());
    reason = "";
    problem = "";
    open = true;
  }

  function send(action: "PhytosanitaryCertificate" | "Remove") {
    if (busy) return;
    if (action !== "Remove" && same) {
      problem = i18n.m.work.editBatch.nothingChanged;
      return;
    }
    if (!reason.trim()) {
      problem = copy.reasonNeeded;
      return;
    }
    if (action === "Remove" && !confirm(copy.removeConfirm)) return;
    busy = true;
    return attempt(
      async () => {
        const body =
          action === "Remove"
            ? { action: "RemovePhytosanitaryCertificate", note: reason.trim() }
            : {
                action,
                certificateNumber: newNumber.trim(),
                certificateDate: newDate,
                note: reason.trim(),
              };
        const { error, response } = seedStockId
          ? await api.POST("/api/seed-stock/{id}/missing-passport", {
              params: { path: { id: seedStockId } },
              body,
            })
          : await api.POST("/api/batches/{id}/missing-passport", {
              params: { path: { id: batchId! } },
              body,
            });
        busy = false;
        if (response.ok) {
          open = false;
          await onSaved();
        } else {
          problem = certificateProblem(
            response.status,
            (error as { problem?: string } | undefined)?.problem,
          );
        }
      },
      (message) => {
        if (message) busy = false;
        problem = message;
      },
    );
  }
</script>

{#if !open}
  <div class="no-print">
    <button type="button" class="small-button" onclick={start}>
      {copy.correct}
    </button>
  </div>
{:else}
  <form
    class="stack no-print"
    onsubmit={(event) => {
      event.preventDefault();
      void send("PhytosanitaryCertificate");
    }}
  >
    <label>
      {i18n.m.compliance.passports.phytoNumberLabel}
      <input bind:value={newNumber} maxlength="100" required />
    </label>
    <DayPicker
      bind:value={newDate}
      label={i18n.m.compliance.passports.phytoDateLabel}
    />
    <label>
      {copy.reasonLabel}
      <input
        bind:value={reason}
        maxlength="500"
        required
        placeholder={copy.reasonPlaceholder}
      />
    </label>
    <p class="muted">{copy.keptNote}</p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <div class="row">
      <button type="submit" disabled={busy}>{copy.save}</button>
      <button type="button" class="secondary" onclick={() => (open = false)}>
        {i18n.m.common.cancel}
      </button>
    </div>
    <div class="certificate-remove">
      <button
        type="button"
        class="secondary destructive"
        disabled={busy}
        onclick={() => void send("Remove")}
      >
        <Trash2 size={16} aria-hidden="true" />
        {copy.remove}
      </button>
    </div>
  </form>
{/if}

<style>
  .certificate-remove {
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }
</style>
