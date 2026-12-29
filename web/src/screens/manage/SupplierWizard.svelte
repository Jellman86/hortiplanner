<script lang="ts">
  import { isOn } from "../../lib/features.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ImagePlus from "@lucide/svelte/icons/image-plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onDestroy, onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { onStepChange, stepOf } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import SupplierBadge from "./SupplierBadge.svelte";
  import { i18n } from "../../lib/i18n";

  type Supplier = Schemas["SupplierResponse"];

  let {
    editing = null,
    onSaved,
    onCancel,
  }: {
    editing?: Supplier | null;
    onSaved: (supplierId: string) => void;
    onCancel: () => void;
  } = $props();

  const steps = [
    {
      id: 1,
      get title() {
        return i18n.m.buying.supplierWizard.nameAndLogo;
      },
    },
    {
      id: 2,
      get title() {
        return i18n.m.buying.supplierWizard.contactDetailsAndAddress;
      },
    },
    {
      id: 3,
      get title() {
        return i18n.m.buying.supplierWizard.registrations;
      },
    },
    {
      id: 4,
      get title() {
        return i18n.m.buying.supplierWizard.whatTheySupplyAndNotes;
      },
    },
  ] as const;

  const maxLogoBytes = 2 * 1024 * 1024;

  let step = $state<number>(1);
  const wizardHistory = createWizardHistory<number>({
    stepKey: "supplierStep",
    trailKey: "supplierTrail",
    initialStep: 1,
  });
  // Initial values are captured once when the wizard opens for a supplier (or a new one).
  // svelte-ignore state_referenced_locally
  let name = $state(editing?.name ?? "");
  // svelte-ignore state_referenced_locally
  let contactName = $state(editing?.contactName ?? "");
  // svelte-ignore state_referenced_locally
  let phone = $state(editing?.phone ?? "");
  // svelte-ignore state_referenced_locally
  let email = $state(editing?.email ?? "");
  // svelte-ignore state_referenced_locally
  let address = $state(editing?.address ?? "");
  // svelte-ignore state_referenced_locally
  let accountReference = $state(editing?.accountReference ?? "");
  // svelte-ignore state_referenced_locally
  let passportRegistrationNumber = $state(
    editing?.passportRegistrationNumber ?? "",
  );
  // svelte-ignore state_referenced_locally
  let otherRegistrations = $state(editing?.otherRegistrations ?? "");
  // svelte-ignore state_referenced_locally
  let supplies = $state(editing?.supplies ?? "");
  // svelte-ignore state_referenced_locally
  let typicalLeadTimeDays = $state(
    editing?.typicalLeadTimeDays?.toString() ?? "",
  );
  // svelte-ignore state_referenced_locally
  let notes = $state(editing?.notes ?? "");

  let logoFile = $state<File | null>(null);
  let logoPreviewUrl = $state<string | null>(null);
  let removeExistingLogo = $state(false);
  let savedSupplierId = $state<string | null>(null);
  let busy = $state(false);
  let problem = $state("");

  function clearPreview() {
    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl);
      logoPreviewUrl = null;
    }
  }

  onDestroy(clearPreview);

  onMount(() => {
    void focusWizardHeading();
    return onStepChange(() => {
      if (stepOf<string>("supplierView") !== "wizard") return;
      const kept = wizardHistory.readStep(1);
      if (kept >= 1 && kept <= steps.length && kept !== step) {
        step = kept;
        problem = "";
        void focusWizardHeading();
      }
    });
  });

  function pickLogo(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (file.size > maxLogoBytes) {
      problem = i18n.m.buying.supplierWizard.thatLogoIsBiggerThan2;
      return;
    }

    problem = "";
    clearPreview();
    logoFile = file;
    logoPreviewUrl = URL.createObjectURL(file);
    removeExistingLogo = false;
  }

  function clearLogo() {
    clearPreview();
    logoFile = null;
    removeExistingLogo = true;
  }

  let formHeading = $state<HTMLHeadingElement>();

  async function focusWizardHeading() {
    await tick();
    formHeading?.focus({ preventScroll: true });
  }

  function pushWizardStep(target: number) {
    step = target;
    wizardHistory.push(target);
  }

  function replaceWizardStep(target: number) {
    step = target;
    wizardHistory.replace(target);
  }

  function goToStep(target: number) {
    if (target > 1 && !name.trim()) {
      problem = i18n.m.buying.supplierWizard.pleaseEnterTheSuppliersNameFirst;
      replaceWizardStep(1);
      void focusWizardHeading();
      return;
    }
    problem = "";
    const mode = wizardHistory.jumpTo(target, step);
    if (mode !== "history") {
      step = target;
    }
    void focusWizardHeading();
  }

  function nextStep() {
    if (step === 1 && !name.trim()) {
      problem = i18n.m.buying.supplierWizard.pleaseEnterTheSuppliersNameFirst;
      void focusWizardHeading();
      return;
    }
    problem = "";
    if (step < steps.length) {
      pushWizardStep(step + 1);
      void focusWizardHeading();
    }
  }

  function previousStep() {
    problem = "";
    if (step > 1) {
      const target = step - 1;
      const mode = wizardHistory.back(target);
      if (mode !== "history") {
        step = target;
      }
      void focusWizardHeading();
    }
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    if (busy) return;

    if (!name.trim()) {
      step = 1;
      problem =
        i18n.m.buying.quickSupplierCreateModal.pleaseEnterTheSuppliersName;
      return;
    }

    // Pressing Enter on steps 1–3 advances the wizard rather than submitting prematurely.
    if (step < steps.length && !editing) {
      nextStep();
      return;
    }

    const leadTime = optional(typicalLeadTimeDays);
    const body = {
      name: name.trim(),
      contactName: optional(contactName),
      phone: optional(phone),
      email: optional(email),
      address: optional(address),
      accountReference: optional(accountReference),
      supplies: optional(supplies),
      typicalLeadTimeDays: leadTime === null ? null : Number(leadTime),
      passportRegistrationNumber: optional(passportRegistrationNumber),
      otherRegistrations: otherRegistrations.trim(),
      notes: optional(notes),
    };

    return attempt(
      async () => {
        busy = true;
        problem = "";
        try {
          let savedId = editing?.id ?? savedSupplierId ?? "";
          if (savedId) {
            const { response } = await api.PUT("/api/suppliers/{id}", {
              params: { path: { id: savedId } },
              body,
            });
            if (!response.ok) {
              problem =
                response.status === 409
                  ? i18n.m.buying.supplierWizard.thatSupplierIsAlreadyOnThe
                  : i18n.m.buying.supplierWizard
                      .pleaseCheckTheSuppliersDetailsAnd;
              return;
            }
          } else {
            const { response, data } = await api.POST("/api/suppliers", {
              body,
            });
            if (!response.ok || !data?.id) {
              problem =
                response.status === 409
                  ? i18n.m.buying.supplierWizard.thatSupplierIsAlreadyOnThe
                  : i18n.m.buying.supplierWizard.pleaseEnterAName;
              return;
            }
            savedId = data.id;
            savedSupplierId = savedId;
          }

          if (logoFile) {
            const upload = await fetch(`/api/suppliers/${savedId}/logo`, {
              method: "PUT",
              body: logoFile,
            });
            if (!upload.ok) {
              problem =
                upload.status === 413
                  ? i18n.m.buying.supplierWizard.theSupplierWasSavedButThe
                  : i18n.m.buying.supplierWizard.theSupplierWasSavedButThe2;
              return;
            }
          } else if (removeExistingLogo && editing?.hasLogo) {
            const removed = await fetch(`/api/suppliers/${savedId}/logo`, {
              method: "DELETE",
            });
            if (!removed.ok) {
              problem = i18n.m.buying.supplierWizard.theSupplierWasSavedButThe3;
              return;
            }
          }

          onSaved(savedId);
        } finally {
          busy = false;
        }
      },
      (message) => {
        busy = false;
        problem = message;
      },
    );
  };
</script>

<div class="stack">
  <div class="wizard-top detail-top">
    <button
      type="button"
      class="secondary detail-back"
      disabled={busy}
      onclick={onCancel}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      {editing
        ? i18n.m.buying.supplierWizard.backToSupplier
        : i18n.m.buying.supplierDetail.backToSuppliers}
    </button>
  </div>

  <h1 tabindex="-1" bind:this={formHeading}>
    {editing
      ? i18n.t(i18n.m.buying.supplierWizard.change, { name: editing.name })
      : i18n.m.buying.supplierWizard.addASupplier}
  </h1>

  <WizardSteps
    {steps}
    current={step}
    label={i18n.m.buying.supplierWizard.supplierSteps}
    {busy}
    canVisit={(target) => editing !== null || target === 1 || !!name.trim()}
    onSelect={(target) => goToStep(target as 1 | 2 | 3 | 4)}
  />

  {#if problem}
    <div class="stack tight">
      <p class="problem" role="alert">{problem}</p>
      {#if savedSupplierId && !editing}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => onSaved(savedSupplierId!)}
        >
          {i18n.m.buying.supplierWizard.continueWithoutLogo}
        </button>
      {/if}
    </div>
  {/if}

  <form class="form-card stack wizard-form" onsubmit={save} data-edit-form>
    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <label>
            {i18n.m.buying.supplierWizard.name}
            <input bind:value={name} required />
          </label>

          <div class="logo-picker card stack tight">
            <strong>{i18n.m.buying.supplierWizard.supplierLogoOptional}</strong>
            <p class="muted">
              {i18n.m.buying.supplierWizard.uploadAPngJpegOrWebp}
            </p>
            <div class="logo-picker-row">
              {#if logoPreviewUrl}
                <span class="logo-preview">
                  <img
                    src={logoPreviewUrl}
                    alt={i18n.m.buying.supplierWizard
                      .selectedSupplierLogoPreview}
                  />
                </span>
              {:else if editing && editing.hasLogo && !removeExistingLogo}
                <SupplierBadge
                  supplierId={editing.id}
                  name={name || editing.name}
                  hasLogo={true}
                  size="lg"
                />
              {:else}
                <SupplierBadge
                  supplierId="preview"
                  name={name || "Supplier"}
                  hasLogo={false}
                  size="lg"
                />
              {/if}
              <div class="logo-picker-actions">
                <label class="file-link">
                  <ImagePlus size={16} aria-hidden="true" />
                  {logoPreviewUrl || (editing?.hasLogo && !removeExistingLogo)
                    ? i18n.m.buying.supplierWizard.chooseADifferentLogo
                    : i18n.m.buying.supplierWizard.uploadALogo}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy}
                    onchange={pickLogo}
                  />
                </label>
                {#if logoPreviewUrl || (editing?.hasLogo && !removeExistingLogo)}
                  <button
                    type="button"
                    class="link-button danger-link"
                    disabled={busy}
                    onclick={clearLogo}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    {i18n.m.buying.supplierWizard.removeLogo}
                  </button>
                {/if}
              </div>
            </div>
          </div>
        {:else if step === 2}
          <div class="wizard-two-col">
            <label>
              {i18n.m.buying.supplierWizard.contactName}
              <input bind:value={contactName} />
            </label>
            <label>
              {i18n.m.buying.supplierWizard.phone}
              <input bind:value={phone} inputmode="tel" />
            </label>
            <label>
              {i18n.m.buying.supplierWizard.email}
              <input bind:value={email} inputmode="email" />
            </label>
            <label>
              {i18n.m.buying.supplierDetail.accountReference}
              <input bind:value={accountReference} />
            </label>
          </div>
          <label>
            {i18n.m.buying.supplierWizard.address}
            <textarea bind:value={address} rows="3"></textarea>
          </label>
        {:else if step === 3}
          {#if isOn("Passports")}
            <label>
              {i18n.m.buying.supplierWizard.passportRegistrationNumber}
              <input
                bind:value={passportRegistrationNumber}
                placeholder={i18n.m.buying.supplierWizard.forExampleGb12345}
              />
            </label>
            <p class="muted field-note">
              {i18n.m.buying.supplierWizard
                .usedAutomaticallyWhenRecordingReceivedUk}
            </p>
          {/if}
          <label>
            {isOn("Passports")
              ? i18n.m.buying.supplierDetail.otherRegistrationNumbers
              : i18n.m.buying.supplierDetail.registrationNumbers}
            <textarea
              bind:value={otherRegistrations}
              rows="3"
              placeholder={isOn("Passports")
                ? i18n.m.buying.supplierWizard.seedMarketingOrganicOrAphaNumbers
                : i18n.m.buying.supplierWizard.suchAsAnOrganicCertificateNumber}
              aria-describedby={isOn("Passports")
                ? "supplier-other-registrations-note"
                : undefined}></textarea>
          </label>
          {#if isOn("Passports")}
            <p class="muted field-note" id="supplier-other-registrations-note">
              {i18n.m.buying.supplierWizard.seedOnlySuppliersOftenHaveAn}
            </p>
          {/if}
        {:else}
          <label>
            {i18n.m.buying.supplierWizard.whatTheySupply}
            <input
              bind:value={supplies}
              placeholder={i18n.m.buying.supplierWizard
                .forExampleVegetableSeedPlugsCompost}
            />
          </label>
          <label>
            {i18n.m.buying.supplierWizard.typicalLeadTimeDays}
            <input bind:value={typicalLeadTimeDays} inputmode="numeric" />
          </label>
          <label>
            {i18n.m.buying.supplierWizard.notes}
            <textarea bind:value={notes} rows="3"></textarea>
          </label>
        {/if}
      </div>
    {/key}

    <FormFooter
      primaryLabel={editing
        ? i18n.m.buying.supplierWizard.saveChanges
        : step < steps.length
          ? i18n.m.common.next
          : savedSupplierId
            ? i18n.m.buying.supplierWizard.saveChanges
            : i18n.m.buying.supplierWizard.addThisSupplier}
      primaryType="submit"
      saving={busy}
      secondaryLabel={editing && step < steps.length ? i18n.m.common.next : ""}
      secondaryDisabled={busy}
      onSecondary={editing && step < steps.length ? nextStep : undefined}
      backLabel={step > 1 ? i18n.m.common.back : ""}
      backDisabled={busy}
      onBack={step > 1 ? previousStep : undefined}
      cancelLabel={i18n.m.common.cancel}
      cancelDisabled={busy}
      {onCancel}
    />
  </form>
</div>

<style>
  .wizard-top button {
    width: auto;
  }

  .wizard-form {
    max-width: 46rem;
  }

  .field-note {
    margin: -0.35rem 0 0;
    font-size: 0.9rem;
  }

  .logo-picker {
    background: var(--background);
  }

  .logo-picker p {
    margin: 0;
  }

  .logo-picker-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  .logo-preview {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 7rem;
    height: 4rem;
    padding: 0.25rem 0.45rem;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    background: var(--paper, #ffffff);
  }

  .logo-preview img {
    display: block;
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
  }

  .logo-picker-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    align-items: center;
  }

  .wizard-two-col {
    display: grid;
    gap: 0.75rem;
  }

  @media (min-width: 40rem) {
    .wizard-two-col {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
