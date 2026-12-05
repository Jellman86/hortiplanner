<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import ImagePlus from "@lucide/svelte/icons/image-plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onDestroy } from "svelte";
  import { api } from "../../api/client";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import SupplierBadge from "./SupplierBadge.svelte";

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
    { id: 1, title: "Name and logo" },
    { id: 2, title: "Contact details and address" },
    { id: 3, title: "Registrations" },
    { id: 4, title: "What they supply and notes" },
  ] as const;

  const maxLogoBytes = 2 * 1024 * 1024;

  let step = $state<number>(1);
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
  let busy = $state(false);
  let problem = $state("");

  function clearPreview() {
    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl);
      logoPreviewUrl = null;
    }
  }

  onDestroy(clearPreview);

  function pickLogo(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (file.size > maxLogoBytes) {
      problem =
        "That logo is bigger than 2 MB. Please choose a smaller PNG, JPEG or WebP image.";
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

  function goToStep(target: number) {
    if (target > 1 && !name.trim()) {
      problem = "Please enter the supplier's name first.";
      step = 1;
      return;
    }
    problem = "";
    step = target;
  }

  function nextStep() {
    if (step === 1 && !name.trim()) {
      problem = "Please enter the supplier's name first.";
      return;
    }
    problem = "";
    if (step < steps.length) {
      step += 1;
    }
  }

  function previousStep() {
    problem = "";
    if (step > 1) {
      step -= 1;
    }
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    if (busy) return;

    if (!name.trim()) {
      step = 1;
      problem = "Please enter the supplier's name.";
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
          let savedId = editing?.id ?? "";
          if (editing) {
            const { response } = await api.PUT("/api/suppliers/{id}", {
              params: { path: { id: editing.id } },
              body,
            });
            if (!response.ok) {
              problem =
                response.status === 409
                  ? "That supplier is already on the list."
                  : "Please check the supplier's details and try again.";
              return;
            }
          } else {
            const { response, data } = await api.POST("/api/suppliers", {
              body,
            });
            if (!response.ok || !data?.id) {
              problem =
                response.status === 409
                  ? "That supplier is already on the list."
                  : "Please enter a name.";
              return;
            }
            savedId = data.id;
          }

          if (logoFile) {
            const upload = await fetch(`/api/suppliers/${savedId}/logo`, {
              method: "PUT",
              body: logoFile,
            });
            if (!upload.ok) {
              problem =
                upload.status === 413
                  ? "The supplier was saved, but the logo was larger than 2 MB."
                  : "The supplier was saved, but the logo couldn't be uploaded. Please choose a PNG, JPEG or WebP image.";
            }
          } else if (removeExistingLogo && editing?.hasLogo) {
            await fetch(`/api/suppliers/${savedId}/logo`, {
              method: "DELETE",
            });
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
  <div class="wizard-top">
    <button type="button" class="secondary" disabled={busy} onclick={onCancel}>
      <ArrowLeft size={16} aria-hidden="true" />
      {editing ? "Back to supplier" : "Back to suppliers"}
    </button>
  </div>

  <h1>{editing ? `Change ${editing.name}` : "Add a supplier"}</h1>

  <nav class="wizard-steps" aria-label="Supplier steps">
    {#each steps as item (item.id)}
      <button
        type="button"
        class="step-chip"
        aria-current={step === item.id ? "step" : undefined}
        class:done={step > item.id}
        disabled={busy || (!editing && item.id > 1 && !name.trim())}
        onclick={() => goToStep(item.id)}
      >
        <span class="step-num">
          {#if step > item.id}
            <Check size={14} aria-hidden="true" />
          {:else}
            {item.id}
          {/if}
        </span>
        <span>{item.title}</span>
      </button>
    {/each}
  </nav>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <form class="form-card stack wizard-form" onsubmit={save} data-edit-form>
    <p class="muted step-counter">
      Step {step} of {steps.length} · {steps[step - 1].title}
    </p>

    {#key step}
      <div class="stack wizard-step">
        {#if step === 1}
          <label>
            Name
            <input bind:value={name} required />
          </label>

          <div class="logo-picker card stack tight">
            <strong>Supplier logo (optional)</strong>
            <p class="muted">
              Upload a PNG, JPEG or WebP image up to 2 MB so this supplier
              stands out on your purchases and supplier list.
            </p>
            <div class="logo-picker-row">
              {#if logoPreviewUrl}
                <span class="logo-preview">
                  <img
                    src={logoPreviewUrl}
                    alt="Selected supplier logo preview"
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
                    ? "Choose a different logo"
                    : "Upload a logo"}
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
                    Remove logo
                  </button>
                {/if}
              </div>
            </div>
          </div>
        {:else if step === 2}
          <div class="wizard-two-col">
            <label>
              Contact name
              <input bind:value={contactName} />
            </label>
            <label>
              Phone
              <input bind:value={phone} inputmode="tel" />
            </label>
            <label>
              Email
              <input bind:value={email} inputmode="email" />
            </label>
            <label>
              Account reference
              <input bind:value={accountReference} />
            </label>
          </div>
          <label>
            Address
            <textarea bind:value={address} rows="3"></textarea>
          </label>
        {:else if step === 3}
          <label>
            Passport registration number
            <input
              bind:value={passportRegistrationNumber}
              placeholder="For example, GB 12345"
            />
          </label>
          <p class="muted field-note">
            Used automatically when recording received UK plant passports for
            seed or bought-in plants from this supplier.
          </p>
          <label>
            Other registration numbers
            <textarea
              bind:value={otherRegistrations}
              rows="3"
              placeholder="Seed marketing, organic or APHA numbers"></textarea>
          </label>
        {:else}
          <label>
            What they supply
            <input
              bind:value={supplies}
              placeholder="For example, vegetable seed, plugs, compost and pots"
            />
          </label>
          <label>
            Typical lead time (days)
            <input bind:value={typicalLeadTimeDays} inputmode="numeric" />
          </label>
          <label>
            Notes
            <textarea bind:value={notes} rows="3"></textarea>
          </label>
        {/if}
      </div>
    {/key}

    <div class="wizard-actions">
      {#if step > 1}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={previousStep}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
      {/if}

      {#if step < steps.length}
        <button type="button" disabled={busy} onclick={nextStep}>
          Next
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        {#if editing}
          <button type="submit" class="secondary" disabled={busy}>
            Save changes
          </button>
        {/if}
      {:else}
        <button type="submit" disabled={busy}>
          {editing ? "Save changes" : "Add this supplier"}
        </button>
      {/if}

      <button
        type="button"
        class="link-button"
        disabled={busy}
        onclick={onCancel}
      >
        Cancel
      </button>
    </div>
  </form>
</div>

<style>
  .wizard-top button {
    width: auto;
  }

  .wizard-steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.5rem;
  }

  .step-chip {
    display: flex;
    gap: 0.55rem;
    align-items: center;
    justify-content: flex-start;
    padding: 0.6rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--muted);
    font-size: 0.9rem;
    font-weight: 600;
    text-align: left;
  }

  .step-chip[aria-current="step"] {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 11%, var(--surface));
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--primary) 30%, transparent);
    color: var(--primary);
  }

  .step-chip.done {
    color: var(--text);
  }

  .step-num {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 999px;
    background: var(--background);
    border: 1px solid var(--line);
    font-size: 0.8rem;
  }

  .step-chip[aria-current="step"] .step-num {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary, #fff);
  }

  .wizard-form {
    max-width: 46rem;
  }

  .step-counter {
    margin: 0;
    font-weight: 600;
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
    align-items: center;
    justify-content: center;
    width: 3.75rem;
    height: 3.75rem;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    background: var(--surface);
  }

  .logo-preview img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 2px;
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

  .wizard-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .wizard-actions button {
    width: auto;
  }
</style>
