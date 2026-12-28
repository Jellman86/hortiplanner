<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import { isOn } from "../../lib/features.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { i18n } from "../../lib/i18n";

  let {
    open = false,
    initialName = "",
    onCreated,
    onClose,
  }: {
    open: boolean;
    initialName?: string;
    onCreated: (supplier: Schemas["SupplierResponse"]) => void;
    onClose: () => void;
  } = $props();

  let dialogEl = $state<HTMLDialogElement>();
  let name = $state("");
  let supplies = $state("");
  let passportRegistrationNumber = $state("");
  let notes = $state("");
  let saving = $state(false);
  let problem = $state("");

  $effect(() => {
    if (!dialogEl) return;
    if (open) {
      name = initialName;
      supplies = "";
      passportRegistrationNumber = "";
      notes = "";
      saving = false;
      problem = "";
      if (!dialogEl.open) {
        if (typeof dialogEl.showModal === "function") {
          dialogEl.showModal();
        } else {
          dialogEl.setAttribute("open", "");
        }
      }
    } else if (dialogEl.open) {
      if (typeof dialogEl.close === "function") {
        dialogEl.close();
      } else {
        dialogEl.removeAttribute("open");
      }
    }
  });

  function closeModal() {
    if (saving) return;
    onClose();
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      problem =
        i18n.m.buying.quickSupplierCreateModal.pleaseEnterTheSuppliersName;
      return;
    }

    saving = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const result = await api.POST("/api/suppliers", {
            body: {
              name: cleanedName,
              contactName: null,
              phone: null,
              email: null,
              address: null,
              accountReference: null,
              supplies: optional(supplies),
              typicalLeadTimeDays: null,
              passportRegistrationNumber: optional(passportRegistrationNumber),
              otherRegistrations: null,
              notes: optional(notes),
            },
          });

          if (!result.response.ok || !result.data?.id) {
            problem =
              result.response.status === 409
                ? i18n.m.buying.quickSupplierCreateModal.aSupplierWithThatNameIs
                : i18n.m.buying.quickSupplierCreateModal
                    .thatSupplierCouldNotBeAdded;
            return;
          }

          let created: Schemas["SupplierResponse"] | undefined;
          try {
            const list = await api.GET("/api/suppliers");
            if (list.response.ok && Array.isArray(list.data)) {
              created = list.data.find((item) => item.id === result.data!.id);
            }
          } catch {
            // Fall back to the fields we just saved.
          }

          onCreated(
            created ?? {
              id: result.data.id,
              name: cleanedName,
              contactName: null,
              phone: null,
              email: null,
              address: null,
              accountReference: null,
              supplies: optional(supplies),
              typicalLeadTimeDays: null,
              passportRegistrationNumber: optional(passportRegistrationNumber),
              otherRegistrations: null,
              notes: optional(notes),
              archived: false,
              hasLogo: false,
              purchaseCount: 0,
            },
          );
        },
        (msg) => (problem = msg),
      );
    } finally {
      saving = false;
    }
  }
</script>

<dialog
  class="quick-supplier-dialog"
  bind:this={dialogEl}
  oncancel={(event) => {
    if (saving) event.preventDefault();
  }}
  onclose={() => {
    if (open) onClose();
  }}
  onclick={(event) => {
    if (event.target === dialogEl && !saving) closeModal();
  }}
  aria-labelledby="quick-supplier-dialog-title"
>
  {#if open}
    <form
      class="card stack quick-supplier-card"
      onsubmit={handleSubmit}
      novalidate
    >
      <div class="quick-supplier-head">
        <div>
          <h2 id="quick-supplier-dialog-title">
            {i18n.m.buying.purchases.addANewSupplier2}
          </h2>
          <p class="muted">
            {i18n.m.buying.quickSupplierCreateModal
              .addThisSupplierWithoutLosingAnything}
          </p>
        </div>
        <button
          type="button"
          class="secondary compact-btn"
          disabled={saving}
          onclick={closeModal}
        >
          <X size={16} aria-hidden="true" />
          {i18n.m.common.close}
        </button>
      </div>

      {#if problem}
        <p class="problem" role="alert">{problem}</p>
      {/if}

      <label>
        {i18n.m.buying.quickSupplierCreateModal.supplierName}
        <input
          bind:value={name}
          required
          maxlength="200"
          placeholder={i18n.m.buying.quickSupplierCreateModal.eGHillsideSeeds}
        />
      </label>

      <label>
        {i18n.m.buying.quickSupplierCreateModal.whatTheySupplyOptional}
        <input
          bind:value={supplies}
          maxlength="200"
          placeholder={i18n.m.buying.quickSupplierCreateModal
            .eGSeedYoungPlantsPots}
        />
      </label>

      {#if isOn("Passports")}
        <label>
          {i18n.m.buying.quickSupplierCreateModal
            .plantPassportRegistrationNumberOptional}
          <input
            bind:value={passportRegistrationNumber}
            maxlength="100"
            autocapitalize="characters"
            placeholder={i18n.m.buying.quickSupplierCreateModal.eGGb123456}
          />
        </label>
      {/if}

      <label>
        {i18n.m.buying.quickSupplierCreateModal.notesOptional}
        <textarea bind:value={notes} rows="2" maxlength="500"></textarea>
      </label>

      <div class="row quick-supplier-actions">
        <button type="submit" disabled={saving}>
          <Check size={16} aria-hidden="true" />
          {saving
            ? i18n.m.buying.quickSupplierCreateModal.addingSupplier
            : name.trim()
              ? i18n.t(i18n.m.buying.quickSupplierCreateModal.add, {
                  name: name.trim(),
                })
              : i18n.m.buying.quickSupplierCreateModal.addSupplier}
        </button>
        <button
          type="button"
          class="secondary"
          disabled={saving}
          onclick={closeModal}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {/if}
</dialog>

<style>
  .quick-supplier-dialog {
    padding: 0;
    border: none;
    background: transparent;
    max-width: min(34rem, calc(100vw - 1.5rem));
    width: 100%;
    max-height: calc(100dvh - 1.5rem);
    overflow: visible;
  }

  .quick-supplier-dialog::backdrop {
    background: rgb(15 23 18 / 0.55);
  }

  .quick-supplier-card {
    max-height: calc(100dvh - 1.5rem);
    overflow-y: auto;
    margin: 0;
  }

  .quick-supplier-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .quick-supplier-head h2 {
    margin: 0 0 0.2rem;
  }

  .quick-supplier-head p {
    margin: 0;
    font-size: 0.9rem;
  }

  .quick-supplier-actions {
    justify-content: flex-start;
  }

  .compact-btn {
    width: auto;
    min-height: 2.75rem;
    padding: 0.35rem 0.75rem;
    font-size: 0.85rem;
  }

  @media (max-width: 640px) {
    .quick-supplier-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .quick-supplier-actions button {
      flex: 0 0 auto;
      width: 100%;
    }
  }
</style>
